#!/usr/bin/env bash
# Testa todos os endpoints da API com o servidor já rodando.
# Uso: bash src/scripts/testar-api.sh [url] [email-admin] [senha-admin]
#
# Use só em banco de desenvolvimento: cada rodada deixa um produto e um
# operador de teste desativados, porque têm movimentações e não podem ser excluídos.
# Sai com código 0 se tudo passar e 1 se algo falhar.

for c in curl jq; do
  command -v "$c" >/dev/null || { echo "Instale o $c para rodar os testes."; exit 1; }
done

U=${1:-http://localhost:3000}; EMAIL=${2:-admin@teste.com}; SENHA=${3:-senha123}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; : > "$T/anon"
N=$(date +%s%N); OK=0; RUIM=0; BODY=""
# t descrição status-esperado cookie método rota [json]
t(){ local s; : > "$T/r"; s=$(curl -s --noproxy '*' -m 10 -o "$T/r" -w '%{http_code}' -b "$T/$3" -c "$T/$3" -X "$4" -H 'Content-Type: application/json' ${6:+-d "$6"} "$U$5"); BODY=$(cat "$T/r" 2>/dev/null)
  if [ "$s" = 429 ]; then echo "Limite de requisições atingido (429). Reinicie o servidor e rode de novo."; exit 1; fi
  if [ "$s" = "$2" ]; then OK=$((OK+1)); printf 'OK    %-42s %s\n' "$1" "$s"; else RUIM=$((RUIM+1)); printf 'FALHA %-42s %s (esperado %s) %s\n' "$1" "$s" "$2" "${BODY:0:200}"; fi; }
v(){ if [ "$2" = "$3" ]; then OK=$((OK+1)); printf 'OK    %-42s %s\n' "$1" "$2"; else RUIM=$((RUIM+1)); printf 'FALHA %-42s %s (esperado %s)\n' "$1" "$2" "$3"; fi; }
id(){ [[ "$1" =~ ^[0-9]+$ ]] || { echo "Não encontrei o $2 de teste, parando aqui."; exit 1; }; }
j(){ jq -r "$1" <<<"$BODY" 2>/dev/null; }
saldo(){ t "buscar produto" 200 adm GET "/products/$P"; v "$1" "$(j .product.quantity)" "$2"; }

echo "== auth"
t "login do admin" 200 adm POST /auth/login "$(jq -nc --arg e "$EMAIL" --arg s "$SENHA" '{email:$e,password:$s}')"
[ $RUIM -eq 0 ] || { echo "Sem login de admin não dá para continuar. Confira servidor, e-mail e senha."; exit 1; }
t "login com senha errada" 401 anon POST /auth/login "$(jq -nc --arg e "$EMAIL" '{email:$e,password:"errada"}')"
t "login sem senha" 400 anon POST /auth/login '{"email":"a@a.com"}'
t "/me do admin" 200 adm GET /auth/me; v "cargo no /me" "$(j .employee.role)" ADMIN
t "/me sem login" 403 anon GET /auth/me

echo "== employees"
OP="teste$N@teste.com"; E1="{\"name\":\"Teste $N\",\"email\":\"$OP\",\"password\":\"senha123\",\"role\":\"OPERATOR\""
t "listar sem login" 403 anon GET /employees
t "criar operador" 201 adm POST /employees "$E1}"
t "criar com dados invalidos" 400 adm POST /employees '{}'
t "listar" 200 adm GET /employees; I=$(jq -r --arg e "$OP" '.employees[]|select(.email==$e).id' <<<"$BODY"); id "$I" operador
v "hash da senha nao aparece" "$(grep -c '\$argon2' <<<"$BODY")" 0
t "buscar por id" 200 adm GET "/employees/$I"
t "buscar id inexistente" 404 adm GET /employees/99999999
t "buscar id invalido" 400 adm GET /employees/abc
t "atualizar" 200 adm PUT "/employees/$I" "$E1,\"active\":true}"
t "login do operador" 200 op POST /auth/login "{\"email\":\"$OP\",\"password\":\"senha123\"}"
t "operador nao lista funcionarios" 403 op GET /employees

echo "== products"
K="{\"sku\":\"T$N\",\"name\":\"Produto teste\",\"description\":\"teste\",\"minStock\":1"
t "listar sem login" 403 anon GET /products
t "operador nao cria produto" 403 op POST /products "$K}"
t "criar" 201 adm POST /products "$K}"
t "sku repetido" 409 adm POST /products "$K}"
t "dados invalidos" 400 adm POST /products '{}'
t "operador lista" 200 op GET /products; P=$(jq -r --arg s "T$N" '.products[]|select(.sku==$s).id' <<<"$BODY"); id "$P" produto
t "atualizar" 200 adm PUT "/products/$P" "$K,\"quantity\":500}"
saldo "PUT nao mexe no saldo" 0
t "atualizar id inexistente" 404 adm PUT /products/99999999 "${K/T$N/X$N}}"
t "operador nao exclui" 403 op DELETE "/products/$P"
t "criar outro para excluir" 201 adm POST /products "${K/T$N/D$N}}"
t "listar" 200 adm GET /products; Q=$(jq -r --arg s "D$N" '.products[]|select(.sku==$s).id' <<<"$BODY")
t "excluir" 200 adm DELETE "/products/$Q"; t "excluir de novo" 404 adm DELETE "/products/$Q"

echo "== stock"
m(){ echo "{\"productId\":$P,\"type\":\"$1\",\"quantity\":$2${3:+,\"reversalOf\":$3}}"; }
t "sem login" 403 anon POST /stock "$(m IN 1)"
t "entrada de 10" 201 op POST /stock "$(m IN 10)"
t "saida de 4" 201 op POST /stock "$(m OUT 4)"
saldo "saldo depois de +10 -4" 6
t "saida maior que o saldo" 409 op POST /stock "$(m OUT 7)"
t "quantidade invalida" 400 op POST /stock "$(m OUT 0)"
t "listar" 200 op GET /stock; S=$(jq -r --argjson p "$P" '[.movements[]|select(.productId==$p and .type=="OUT").id][0]' <<<"$BODY")
t "buscar por id" 200 op GET "/stock/$S"; v "movimento no nome do operador" "$(j .movement.employeeId)" "$I"
t "buscar id inexistente" 404 op GET /stock/99999999
t "estorno com tipo errado" 400 op POST /stock "$(m OUT 4 "$S")"
t "estorno da saida" 201 op POST /stock "$(m IN 4 "$S")"
t "estorno repetido" 409 op POST /stock "$(m IN 4 "$S")"
saldo "saldo (estorno repetido foi desfeito)" 10
for i in 1 2 3 4 5; do curl -s --noproxy '*' -m 10 -o /dev/null -w '%{http_code}\n' -b "$T/op" -H 'Content-Type: application/json' -d "$(m OUT 4)" "$U/stock" > "$T/c$i" & done; wait
v "5 saidas de 4 ao mesmo tempo: so 2 passam" "$(cat "$T"/c? | grep -c 201)" 2
saldo "saldo final" 2

echo "== limpeza (tem movimentacao, entao desativa)"
t "desativar produto" 200 adm PUT "/products/$P" "$K,\"active\":false}"
t "desativar operador" 200 adm PUT "/employees/$I" "$E1,\"active\":false}"
t "/me do operador desativado" 401 op GET /auth/me
t "logout" 200 adm POST /auth/logout
t "/me depois do logout" 403 adm GET /auth/me
echo; echo "Passaram: $OK | Falharam: $RUIM"; [ $RUIM -eq 0 ]

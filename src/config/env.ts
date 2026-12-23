const env = {
    PORT: process.env.PORT,
    MYSQLPASSWORD: process.env.MYSQLPASSWORD,
    MYSQLUSER: process.env.MYSQLUSER,
    MYSQLHOST: process.env.MYSQLHOST,
    MYSQLDATABASE: process.env.MYSQLDATABASE,
    MORGAN_STATUS: process.env.MORGAN_STATUS,
    JWT_SECRET: process.env.JWT_SECRET,
}

export default env;
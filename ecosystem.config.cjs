module.exports = {
  apps: [
    {
      name: "swms-backend",
      cwd: "./backend",
      script: "server.js",
      env: {
        NODE_ENV: "production",
        HOST: "0.0.0.0",
        PORT: process.env.PORT || 5000
      }
    }
  ]
};

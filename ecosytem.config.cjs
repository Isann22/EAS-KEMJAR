module.exports = {
  apps: [
    {
      name: 'api',
      script: './dist/src/index.js',
      cwd: './apps/api',
      env: {
        NODE_ENV: 'production',
      },
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '500M',
      error_file: '~/.pm2/logs/api-error.log',
      out_file: '~/.pm2/logs/api-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true
    },
    {
      name: 'web',
      script: '.next/standalone/apps/web/server.js',
      cwd: './apps/web',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        HOSTNAME: '0.0.0.0'
      },
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '500M',
      error_file: '~/.pm2/logs/web-error.log',
      out_file: '~/.pm2/logs/web-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true
    }
  ]
}

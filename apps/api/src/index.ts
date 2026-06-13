import 'dotenv/config'
import './config/env.js'
import { serve } from '@hono/node-server'
import { app } from './app.js'

const port = Number(process.env.PORT) || 3000

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`api docs : http://localhost:${info.port}/api/docs`)
  },
)

// export default {
//   port,
//   hostname: '0.0.0.0',
//   fetch: app.fetch
// }

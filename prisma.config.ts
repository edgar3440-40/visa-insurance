import { defineConfig } from 'prisma/config';

export default defineConfig({
  datasource: {
    url: 'prisma+postgres://accelerate.prisma-data.net/?api_key=API_KEY',
  },
});

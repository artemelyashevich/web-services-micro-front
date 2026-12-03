import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  experimental: { useTypeScriptCli: false, workerThreads: true, cpus: 2, webpackBuildWorker: false },
};

export default config;

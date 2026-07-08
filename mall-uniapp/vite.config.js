import { loadEnv } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import path from 'path';
// import viteCompression from 'vite-plugin-compression';
import uniReadPagesV3Plugin from './sheep/router/utils/uni-read-pages-v3';
import mpliveMainfestPlugin from './sheep/libs/mplive-manifest-plugin';

function h5HistoryFallbackPlugin() {
	return {
		name: 'cruise-h5-history-fallback',
		configureServer(server) {
			server.middlewares.use((req, _res, next) => {
				const url = req.url || '';
				const accept = req.headers.accept || '';
				const pathname = url.split('?')[0];
				const isPageRoute = pathname.startsWith('/pages/') && !path.extname(pathname);
				if (isPageRoute && accept.includes('text/html')) {
					req.url = '/index.html';
				}
				next();
			});
		},
	};
}

// https://vitejs.dev/config/
export default (command, mode) => {
	const env = loadEnv(mode, __dirname, 'SHOPRO_');
	return {
		envPrefix: "SHOPRO_",
		plugins: [
			h5HistoryFallbackPlugin(),
			uni(),
			// viteCompression({
			// 	verbose: false
			// }),
			uniReadPagesV3Plugin({
				pagesJsonDir: path.resolve(__dirname, './pages.json'),
				includes: ['path', 'aliasPath', 'name', 'meta'],
			}),
			mpliveMainfestPlugin(env.SHOPRO_MPLIVE_ON)
		],
		resolve: {
			alias: {
				'@': path.resolve(__dirname),
				sheep: path.resolve(__dirname, './sheep'),
			},
		},
		server: {
			host: true,
			// open: true,
			port: env.SHOPRO_DEV_PORT,
			hmr: {
				overlay: true,
			},
		},
	};
};

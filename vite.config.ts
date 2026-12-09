import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import { VitePWA } from 'vite-plugin-pwa';
import { viteStaticCopy } from 'vite-plugin-static-copy';
const csp="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' blob:; img-src 'self' blob: data:; font-src 'self' blob: data:; media-src 'self' blob: data:; connect-src 'self' blob: data:; worker-src 'self' blob:; frame-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'none'";
export default defineConfig({
 server:{host:'::',port:8080},
 plugins:[
  react(),
  {name:'omnireader-offline-security',apply:'build',transformIndexHtml:{order:'post',handler:()=>[{tag:'meta',attrs:{'http-equiv':'Content-Security-Policy',content:csp},injectTo:'head-prepend'}]}},
  viteStaticCopy({targets:[
   {src:'node_modules/pdfjs-dist/cmaps/*',dest:'pdf/cmaps'},
   {src:'node_modules/pdfjs-dist/standard_fonts/*',dest:'pdf/standard_fonts'},
   {src:'node_modules/pdfjs-dist/wasm/*',dest:'pdf/wasm'},
   {src:'src/assets/app-icon.png',dest:'icons'}
  ]}),
  VitePWA({registerType:'autoUpdate',injectRegister:'auto',manifest:{name:'اُمنی‌ریدر',short_name:'اُمنی‌ریدر',lang:'fa',dir:'rtl',description:'همهٔ سندهای شما، در یک برنامه.',theme_color:'#f6f7f9',background_color:'#f6f7f9',display:'standalone',start_url:'/',icons:[{src:'/icons/app-icon.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},workbox:{globPatterns:['**/*.{js,mjs,css,html,woff,woff2,svg,png,bcmap,pfb,ttf,wasm,bin}'],maximumFileSizeToCacheInBytes:20*1024*1024,navigateFallback:'/index.html',cleanupOutdatedCaches:true}})
 ],
 resolve:{alias:{'@':path.resolve(__dirname,'./src')}},
 optimizeDeps:{exclude:['pdfjs-dist','epubjs']},
 build:{target:'es2022'},
 worker:{format:'es'}
});

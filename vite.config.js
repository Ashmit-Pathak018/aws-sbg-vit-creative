import {defineConfig} from 'vite'

// Split the large, rarely changing libraries into their own long-cacheable chunks so the
// entry chunk only carries the site's own code. Order matters: the first match wins.
const vendorChunks=[
 ['three-postprocessing',/[\\/]node_modules[\\/]three[\\/]examples[\\/]/],
 ['three',/[\\/]node_modules[\\/]three[\\/]/],
 ['r3f',/[\\/]node_modules[\\/](@react-three|zustand|its-fine|react-reconciler|scheduler|suspend-react|react-use-measure|debounce)[\\/]/],
 ['gsap',/[\\/]node_modules[\\/]gsap[\\/]/],
 ['react',/[\\/]node_modules[\\/](react|react-dom)[\\/]/],
]

export default defineConfig({
 esbuild:{jsx:'automatic'},
 build:{
  // three.js is a single ~700 kB module and cannot be split further.
  chunkSizeWarningLimit:800,
  // Three pages: the main experience, the standalone Team page and the photo Gallery.
  rollupOptions:{input:{main:'index.html',team:'team.html',gallery:'gallery.html'},output:{manualChunks(id){
   for(const [name,pattern] of vendorChunks)if(pattern.test(id))return name
   // The 42k-point portrait mask data is only needed by the intro renderer.
   if(/[\\/]src[\\/]rd[\\/]portrait-data\.js$/.test(id))return 'portrait-data'
  }}}
 }
})

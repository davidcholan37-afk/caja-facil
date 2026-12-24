const { chromium } = require('playwright');
(async()=>{const root=process.argv[2];const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
console.log(root);await b.close();})();

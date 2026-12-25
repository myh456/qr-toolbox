// web-ext.config.ts
import { defineWebExtConfig } from 'wxt';

export default defineWebExtConfig({
    binaries: {
        chrome: "path/to/your/chrome.exe",
    },
});
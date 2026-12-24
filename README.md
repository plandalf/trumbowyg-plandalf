# Plandalf for Trumbowyg

Setup guide with screenshots: https://plandalf.com/docs/frameworks/trumbowyg

Add a Buy button, inline Checkout or Deadline timer. Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

## Script tags

Download the [v1.0.0 archive](https://github.com/plandalf/trumbowyg-plandalf/releases/download/v1.0.0/trumbowyg-plandalf-1.0.0.tgz), extract it and copy package/trumbowyg.plandalf.js to your public directory. In your editor template, load jQuery 3, Trumbowyg 2 and its History plugin in order.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/trumbowyg@2/dist/ui/trumbowyg.min.css">
<div id="app"></div>
<script src="https://cdn.jsdelivr.net/npm/jquery@3/dist/jquery.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/trumbowyg@2/dist/trumbowyg.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/trumbowyg@2/dist/plugins/history/trumbowyg.history.min.js"></script>
<script src="/trumbowyg.plandalf.js"></script>
<script>
jQuery(function ($) {
  $('#app').trumbowyg({
    svgPath:'https://cdn.jsdelivr.net/npm/trumbowyg@2/dist/ui/icons.svg',
    tagsToRemove:['script','link','iframe'],
    btns:[['viewHTML'],['historyUndo','historyRedo'],['formatting'],
      ['strong','em','del'],['link','insertImage'],['unorderedList','orderedList'],
      ['plandalf'],['fullscreen']]
  })
})
</script>
```

Choose Plandalf and an element. Save the form to insert beside the current block. Double-click to edit. Read `$('#app').trumbowyg('html')` to save. Keep hr in tagsToKeep and out of tagsToRemove. History provides undo and redo.

## npm and server rendering

In the app directory update package.json with

```sh
npm install jquery@3 trumbowyg@2 https://github.com/plandalf/trumbowyg-plandalf/releases/download/v1.0.0/trumbowyg-plandalf-1.0.0.tgz
```

For a bundled editor use this in your browser entry point instead of the script imports. Copy node_modules/trumbowyg/dist/ui/icons.svg to your public directory. Use the same initialisation above with svgPath set to /icons.svg.

```js
import $ from 'jquery'
import 'trumbowyg/dist/ui/trumbowyg.min.css'
import {register} from 'trumbowyg-plandalf'
window.jQuery = $
await import('trumbowyg')
await import('trumbowyg/dist/plugins/history/trumbowyg.history.js')
register($)
```

In your server template (e.g. src/page.js)

```js
import {render} from 'trumbowyg-plandalf/server'
const html = render(cleanAuthorHtml, {host:'YOUR-ORG.plandalf.dev', mode:'test',loadOnEveryPage:false}, 'page.html')
```

Call once per page. Sanitise author HTML before rendering. Retain the title attribute on hr elements for the inert markers, and disallow event attributes, active scripts, unsafe URLs and direct data-plandalf attributes. The helper preserves ordinary HTML including its attributes. It is not a sanitiser. For unsupported tags pass a fourth argument (type, parse5Node) returning safe HTML. Without a converter an unsupported tag stops publication. On removal, strip hr elements whose title starts with plandalf- or they appear as horizontal rules.

## Settings and publication

Defaults are admin.plandalf.dev, live and off. Set the three options above in your server configuration. To check settings in a private editor, provide an empty form with id shop and an empty pre, then import shopForm from 'trumbowyg-plandalf/settings' and call shopForm(options, preview). The preview callback receives validated options and should return page HTML as a string or promise. This form does not save settings. Keep writes behind your application’s authorisation and CSRF checks.

Replace YOUR-ORG with your shop subdomain and switch to live when ready. Use your shop’s own plandalf.dev subdomain for Deadline timers. Paste a Checkout link or enter its slug. Leave Mode at Site default to inherit the configured mode. Add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

Render the result as HTML in the main page document, including in separate mobile templates. Use only trusted author content. Escape comments separately. A visitor’s browser loads https://&lt;host&gt;/js/plandalf-sdk.js asynchronously once on pages with elements, or on all pages if enabled. No API key or server request is needed. See https://plandalf.com/docs/help/troubleshooting#csp for content security policy requirements.

Run npm run build in your app after changing the editor or renderer, deploy the output and clear page caches. To remove, migrate saved elements or filter them out before loading documents, remove registration and rendering imports, run npm uninstall trumbowyg-plandalf, rebuild and purge page caches.

Tested with Trumbowyg 2.31.0, jQuery 3.8.0 and Node 20.19.4, 22.16.0 and 24.15.0. MIT licence.

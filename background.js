// PinName. Copyright (c) 2026 noKikoushi. All rights reserved.

// tr.pinterest.com, pinterest.co.uk, i.pinimg.com... but not pinterest.evil.com
const PINTEREST =
  /(^|\.)pinterest\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$|(^|\.)pinimg\.com$/i;

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function isPinterest(url) {
  try {
    return PINTEREST.test(new URL(url.replace(/^blob:/, "")).hostname);
  } catch {
    return false;
  }
}

function randomName() {
  let name = "";
  for (const n of crypto.getRandomValues(new Uint8Array(15))) name += CHARS[n % 62];
  return name;
}

chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  const isMedia = /^(image|video)\//.test(item.mime);

  // a pin can link to a pdf or zip on another site, leave those alone
  if (
    !isPinterest(item.url) &&
    !isPinterest(item.finalUrl) &&
    !(isPinterest(item.referrer) && isMedia)
  ) {
    suggest();
    return;
  }

  let ext = item.filename.match(/\.[a-z0-9]{2,5}$/i)?.[0].toLowerCase() ?? "";
  if (!ext && isMedia) ext = "." + item.mime.split("/")[1].replace("jpeg", "jpg");

  suggest({ filename: randomName() + ext, conflictAction: "uniquify" });
});

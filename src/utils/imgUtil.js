const BASE_URL = "http://localhost:8081";

export function formatImgUrl(imgStr) {
  if (!imgStr || !imgStr.trim()) return "";
  const str = imgStr.trim();
  
  // 网络图片直接返回
  if (/^http(s)?:\/\//.test(str)) return str;
  
  // 以 / 开头的图片
  if (str.startsWith('/')) return BASE_URL + str;
  
  // 纯文件名 → 自动拼接
  return `${BASE_URL}/images/${str}`;
}

export function getProductFirstImg(row) {
  if (!row) return "";
  let target = "";

  // 优先取多图
  if (row.images?.trim()) {
    const arr = row.images.split(',').map(item => item.trim()).filter(Boolean);
    target = arr[0] || '';
  } 
  // 其次取封面图
  else if (row.imageUrl?.trim()) {
    target = row.imageUrl.trim();
  }

  return formatImgUrl(target);
}
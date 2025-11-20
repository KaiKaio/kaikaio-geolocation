// 获取显示定位结果的元素（id="output"）
let output = document.getElementById("output");
// 获取另一个输出容器（id="out"）
let out = document.getElementById("out");
// 获取用于显示 Google 地图预览链接的元素（id="preview"）
let preview = document.getElementById("preview");
// 主入口函数：使用浏览器 Geolocation API 获取位置
const geolocation = () => {
    // 检查浏览器是否支持地理定位
    if (navigator.geolocation) {
        // 异步请求当前位置：成功回调 rit，失败回调 fileit
        navigator.geolocation.getCurrentPosition(rit, fileit);
        // 修改按钮文案为再次获取定位
        document.getElementById("button").value = "Get my geolocation again";
        // 将按钮点击事件设置为刷新页面
        document.getElementById("button").onclick = () => window.location.reload();
    }
    else {
        // 不支持地理定位时的提示处理
        output.innerHTML = "此浏览器不支持地理定位";
        output.style.display = "inherit";
    }
}

// 成功回调：渲染经纬度、Google 地图链接，并创建 Leaflet/OSM 地图
const rit = (position) => {
    // 拼接纬度文本并换行
    let mylocation = `lat:${position.coords.latitude}<br>`;
    // 拼接经度文本并空一行
    mylocation += `lng:${position.coords.longitude}<br><br>`;
    // 将经纬度信息写入页面
    output.innerHTML = mylocation;
    // 生成 Google 地图查询链接
    const my_preview = `https://www.google.com/maps/?q=${position.coords.latitude},${position.coords.longitude}`;
    // 在页面插入可点击链接，target='_blank' 新窗口打开
    preview.innerHTML = `<a target='_blank' href='${my_preview}'>Google Maps!</a><br><br>`;
    // 获取地图容器（id="osm-map"），并设置高度以让地图可见
    let element = document.getElementById('osm-map');
    element.style.height = '300px';
    // 创建 Leaflet 地图实例，绑定到容器元素
    let map = L.map(element);
    // 添加 OpenStreetMap 瓷砖图层，使用 https 避免混合内容问题
    L.tileLayer('https://{s}.tile.osm.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    // 构建目标经纬度坐标
    let target = L.latLng(position.coords.latitude, position.coords.longitude);
    // 设置地图视野中心和缩放级别（14 为近距离城市级）
    map.setView(target, 14);
    // 在当前位置添加一个标记点
    L.marker(target).addTo(map);
    // 让输出区域可见
    output.style.display = "inherit";
    // 显示 out 容器（用于包裹地图/信息）
    out.style.display = "inherit";
}

// 失败回调：根据错误类型给出人性化提示
const fileit = (error) => {
    switch (error.code) {
        case error.PERMISSION_DENIED:
            // 用户拒绝授权定位
            output.innerHTML = "权限被拒绝，请给予权限后再试";
            break;
        case error.POSITION_UNAVAILABLE:
            // 无法获取位置信息（设备或网络问题）
            output.innerHTML = "位置信息不可用，请过一段时间再试";
            break;
        case error.TIMEOUT:
            // 定位请求超时
            output.innerHTML = "Request Timed out, please try again";
            break;
        case error.UNKNOWN_ERROR:
            // 未知错误
            output.innerHTML = "Unknown Error please try again";
            break;
    }
}
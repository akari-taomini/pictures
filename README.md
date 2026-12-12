# pictures
## 桃桃 · 余音 | TauriTavern 版 0.1.5

请先确认 TauriTavern 本体版本至少为 2.5.0。iPhone 可在 [TestFlight](https://testflight.apple.com/join/gpqAdeTm) 更新。在应用中打开「扩展 → 安装扩展」，粘贴下面这行，安装完成后重新加载酒馆。

```text
https://github.com/akari-taomini/pictures.git
```

点悬浮球，生成二维码，用网易云音乐 App 扫码确认。同一台手机可以先截图，再用扫一扫从相册选图。若出现网络授权提示，登录时请核对 https://music.163.com 后点「信任并连接」。授权对同一 WebView 内的其他扩展也有效。

- 免 Termux、Node 和 Python。依赖 TauriTavern 原生网络接口和扩展存储。首次移植，尚未在真机验证。
- 仅接入网易云。支持每日推荐、歌单分页、搜索、歌词和播放队列。收起面板可以继续聊天。只播放账号获得的完整音频，会员曲目仍受平台授权限制。
- 直接播放失败时尝试在内存缓冲整首歌，单次最多 96 MiB。歌单缓存在本次会话，重启后重新获取。
- 外观、悬浮球、音质和播放模式写入扩展存储。登录信息保存在本机 WebView 的 IndexedDB，同源扩展可能访问，请只安装可信扩展。共用设备时请在设置里退出登录。
- 本版没有 QQ 音乐。使用 Termux 跑 SillyTavern 的朋友请用[原版安装说明](https://github.com/akari-taomini/music#readme)。

二维码组件授权见 [LICENSES.md](LICENSES.md)。

若扫码后出现 8821，请点「开始网易安全验证」，在余音内亲自完成网易易盾验证。仅在点击后加载网易的验证和设备识别脚本，它们在隔离窗口中运行。验证结果只用于当前登录，不保存。二维码过期后需要重新扫码。

如果验证背景图加载失败，余音会尝试通过酒馆原生网络从网易验证图片域名获取原图。只在此次验证窗口内显示，不写入磁盘。若酒馆询问授权，请核对域名，授权对同一 WebView 的其他扩展也有效。

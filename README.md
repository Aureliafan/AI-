<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# AI 影视导演助手

上传本地视频，调用 Gemini 分析镜头内容、景别、运镜、对白和音轨，并生成专业视听报告、AI 生图提示词及九宫格概念分镜图。视频使用 Gemini Files API 上传和预处理，不会因将大文件转成 Base64 而超出 inline 请求限制；分析完成后会删除临时上传文件。

**在 AI Studio 中打开：** https://ai.studio/apps/drive/1SQ0ZB2IRhMH0TVkoUDfKrl9on3nMHfrQ

## 本地运行

**环境要求：** Node.js

1. 安装依赖：`npm install`
2. 在项目根目录的 `.env.local` 中设置 `GEMINI_API_KEY=你的 Gemini API 密钥`。AI Studio 部署环境请配置 `API_KEY`。
3. 启动开发服务器：`npm run dev`

应用支持上传最大 100MB、时长不超过 3 分钟的视频。默认分析模型为 `gemini-3-pro-preview`，可在页面顶部更改；分镜图使用 `gemini-2.5-flash-image` 生成。

<p align="center">
  <img src="./readme_assets/images/logo.png" alt="Presenton" />
</p>

<p align="center">
  <a href="https://github.com/presenton/presenton/blob/main/README.md"><strong>上游 README</strong></a> &middot;
  <a href="https://docs.presenton.ai/"><strong>官方文档</strong></a> &middot;
  <a href="https://github.com/mamamii/presenton/releases"><strong>Releases</strong></a> &middot;
  <a href="https://github.com/mamamii/presenton/issues"><strong>Issues</strong></a>
</p>

<p align="center">
  <a href="https://github.com/presenton/presenton/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-Apache%202.0-blue?style=flat" alt="Apache2.0" /></a>
  <a href="https://presenton.ai/"><img src="https://img.shields.io/badge/Platform-Docker%20%7C%20Windows%20%7C%20Linux-lightgrey?style=flat" alt="Platform" /></a>
  <a href="https://github.com/mamamii/presenton/pkgs/container/presenton"><img src="https://img.shields.io/badge/Image-ghcr.io%2Fmamamii%2Fpresenton%3Adev-blue?style=flat" alt="Docker image" /></a>
</p>

# Presenton 简体中文版（非官方 fork）

> 本仓库是 [presenton/presenton](https://github.com/presenton/presenton) 的简体中文 fork，基于官方 `0.9.13-beta`，默认分支 `main` 即简体中文版。
> 本 README 只说明 **本 fork 的改动** 与 **部署要求**；上游的功能介绍、API 与环境变量完整清单不再翻译，请直接查阅[上游 README](https://github.com/presenton/presenton/blob/main/README.md) 与[官方文档](https://docs.presenton.ai/)。

## 目录

- [快速开始](#快速开始)
- [本 fork 的改动](#本-fork-的改动)
- [部署要求](#部署要求)
- [构建与发布](#构建与发布)
- [已知问题](#已知问题)
- [相关链接](#相关链接)
- [免责声明](#免责声明)

## 快速开始

```bash
docker run -it --name presenton -p 5001:80 -v "./app_data:/app_data" ghcr.io/mamamii/presenton:dev
```

启动后在浏览器打开 <http://localhost:5001> 即可使用。桌面安装包（Windows `.exe`、Linux `.deb` / `.AppImage`）见 [Releases](https://github.com/mamamii/presenton/releases)。

## 本 fork 的改动

| 内容 | 说明 |
| --- | --- |
| 简体中文界面 | 新增 `zh` 语言包（`servers/nextjs/messages/zh.json`，与 `en/de/ar` 逐键对齐）；设置中可选「简体中文」，中文浏览器（`zh` / `zh-CN` / `zh-SG` / `zh-Hans-CN`）自动命中；Electron 桌面端首次启动写入 `NEXT_LOCALE=zh` Cookie，开箱即中文 |
| 自定义 LLM 兼容 | `LLM=custom` 下大纲生成、幻灯片结构/内容生成与编辑改用 prompt-based JSON；大纲响应支持裸 JSON / Markdown 围栏 / 前后夹带文字，解析失败重试一次；`PRESENTON_OUTLINE_DEBUG=1`、`PRESENTON_OUTLINE_DEBUG_RAW=1` 可排查问题 |
| 可编辑表格导出 | `servers/nextjs/lib/smart-slide-export-html.ts` 在导出前把 `<table>` 改写为等价的 `<div>` 表格结构，单元格文字成为 PPTX 原生文本形状（每格一个文本框，可改字、字体与颜色；不是 PowerPoint 原生表格对象）；`colspan` / `rowspan`、嵌套表格等复杂表格仍保持旧的截图行为 |
| 导出文件名保留中文标题 | 下载地址附带 `download` 参数，`/api/export-presentation/file` 校验后写入 `Content-Disposition`（`filename*` 按 RFC 5987 编码），中文标题导出为 `标题.pptx` / `标题.pdf` |
| Electron 桌面端 | `npmRebuild: false`（`sharp`、`@parcel/watcher` 自带 N-API 预编译二进制）；支持 `PRESENTON_ELECTRON_DIST` 复用本地 Electron 包；菜单、对话框、通知中文化；更新检查指向本 fork 仓库 |

### 仓库与产物

- **分支**：只保留 `main`（早期开发分支已合并并删除）。
- **Docker 镜像**：`ghcr.io/mamamii/presenton:dev`（`linux/amd64` + `linux/arm64`）；发布 Release 时同时推送与 Release 标签同名的镜像标签。
- **桌面安装包**：Windows `.exe`（NSIS）、Linux `.deb` / `.AppImage`（macOS 未构建），由 GitHub Actions 构建并作为 Release 附件发布，见 [Releases](https://github.com/mamamii/presenton/releases)。

## 部署要求

### Docker

- 端口：容器内为 `80`，按需映射（示例为 `5001`，换端口改 `-p` 即可）。
- 数据卷：`./app_data` → `/app_data`，配置、数据库与导出文件都在其中。
- 本地构建：`docker build -t presenton-zh:local .`；`Dockerfile` 的 `nextjs-builder` 阶段会现场执行 `npm ci && npm run build`，不依赖本地构建产物。
- Docker Compose：仓库自带 `docker-compose.yml`（`production`、`production-gpu`、`development`、`development-gpu`），环境变量写进同目录 `.env`，例如 `PRESENTON_HTTP_HOST_PORT=8080 docker compose up production`。

### Electron 桌面版

- 前置条件：Node.js（LTS）、npm、Python 3.11 与 [uv](https://docs.astral.sh/uv/)（用于 `servers/fastapi` 后端）。
- 首次初始化：`cd electron && npm run setup:env`（安装 Node 依赖、在 FastAPI 服务中执行 `uv sync`、安装 Next.js 依赖）。
- 开发模式：`npm run dev`；打包：`npm run build:all`，产物位于 `electron/dist/`。
- LLM 与图像服务商在应用内配置，也可使用与 Docker 相同的环境变量。
- 桌面端不提供对外 REST API / MCP 服务（`PRESENTON_ELECTRON=true` 时关闭，与上游一致）。

### 环境变量要点

| 变量 | 说明 |
| --- | --- |
| **LLM** | 文本服务商：`openai`、`deepseek`、`google`、`vertex`、`azure`、`bedrock`、`openrouter`、`fireworks`、`together`、`cerebras`、`anthropic`、`litellm`、`lmstudio`、`ollama`、`custom`、`codex` |
| **`<服务商>_API_KEY`** / **`<服务商>_MODEL`** | 随所选服务商必填，例如 `OPENAI_API_KEY` + `OPENAI_MODEL`、`DEEPSEEK_API_KEY` + `DEEPSEEK_MODEL`、`GOOGLE_API_KEY` + `GOOGLE_MODEL`、`ANTHROPIC_API_KEY` + `ANTHROPIC_MODEL` |
| **CUSTOM_LLM_URL** / **CUSTOM_LLM_API_KEY** / **CUSTOM_MODEL** | `LLM=custom` 时必填；端点需实现 `POST /v1/chat/completions`（不要求 `response_format` JSON Schema） |
| **OLLAMA_URL** / **OLLAMA_MODEL** | `LLM=ollama` 时使用；Docker 中地址填 `http://host.docker.internal:11434` |
| **IMAGE_PROVIDER** | `pexels`、`pixabay`、`gemini_flash`、`gpt-image-2`、`gpt-image-2.5-flare`、`comfyui`、`open_webui`、`openai_compatible` 等；未设置但配置了 `OPENAI_API_KEY` 时默认 `gpt-image-2.5-flare` |
| **PRESENTON_PUBLIC_URL** | 浏览器可访问的对外地址，生成的下载、编辑与预览链接都使用它 |
| **PRESENTON_COMMUNITY_ENABLED** | 默认 `true`；离线部署必须设为 `false` |
| **AUTH_USERNAME** / **AUTH_PASSWORD** | 首次启动创建主管理员（用户名 ≥ 3 字符，密码 ≥ 8 字符）；轮换或恢复时改用 `AUTH_OVERRIDE_FROM_ENV=true` / `RESET_AUTH=true` |
| **DATABASE_URL** | 可选；未设置时使用 `app_data` 下的 SQLite |
| **DISABLE_ANONYMOUS_TRACKING** | 设为 `true` 关闭匿名遥测 |

完整变量清单、各服务商 `docker run` 示例与 API / MCP 认证说明见[上游 README](https://github.com/presenton/presenton/blob/main/README.md)（英文）。

### 离线 / 无外网部署

- 关闭社区图库：`PRESENTON_COMMUNITY_ENABLED=false`（同时停止社区 API 请求）。
- 图标搜索与演示记忆（Mem0）使用本地 FastEmbed 模型；Docker 镜像在构建时已下载并校验这些模型，运行时无需联网。若使用本地构建的镜像，可先在联网机器填充缓存（在 `servers/fastapi` 下执行 `FASTEMBED_CACHE_PATH=/path/to/cache PRESENTON_FASTEMBED_ICON_CACHE_DIR=/path/to/cache uv run python scripts/warm_fastembed_cache.py`），把缓存目录复制到离线主机后，让这两个变量指向它并设置 `HF_HUB_OFFLINE=1`。
- 不需要演示记忆时可设 `MEM0_ENABLED=false`，不影响演示生成。
- 导出页字体依赖 `fonts.googleapis.com`；无法访问时请改用内置本地字体，否则文字会被逐段截成图片。

## 构建与发布

### Docker 镜像

工作流 `.github/workflows/docker-release.yml`。

- 发布 Release：在 GitHub 创建并发布 Release（目标分支选 `main`），工作流自动推送 `ghcr.io/mamamii/presenton:<release-tag>`。
- 手动构建最新 `dev`：GitHub → **Actions** → **Docker Release** → **Run workflow**（分支保持 `main`）→ 产出 `ghcr.io/mamamii/presenton:dev`。

### 桌面安装包

工作流 `.github/workflows/electron-release.yml`。

- 推送 `main` 即自动发布：工作流取当前最新 `vX.Y.Z` tag 的下一个补丁号（例如 `v1.0.14` → `v1.0.15`），在 Windows 与 Ubuntu 22.04 上执行 `npm run build:all`，然后创建该 tag 的 Release 并上传 `.exe` / `.deb` / `.AppImage`。
- 手动推送 `v*` tag 时按该 tag 构建并发布；Actions 中 **Run workflow** 可填已有 tag 重跑，留空同样自动递增补丁号。
- 若同一提交已有指向它的 `vX.Y.Z` tag，则复用该 tag 重新上传附件，重跑不会多占一个 tag 号。
- 自动发布的 Release 由 `GITHUB_TOKEN` 创建，不会触发 `Docker Release`；需要 `ghcr.io/mamamii/presenton:dev` 时在 Actions 手动运行 **Docker Release**。
- 产物未做代码签名：Windows SmartScreen 会提示「未知发布者」，选择「更多信息 → 仍要运行」。

## 已知问题

- 页面 `<head>` 的 title/description 等 metadata 仍为英文（不影响界面显示）。
- 桌面端未包含对外 REST API / MCP 服务（与上游一致，`PRESENTON_ELECTRON=true` 时关闭）。
- 导出页字体加载失败时（例如容器无法访问 `fonts.googleapis.com`），文字会被 export-core 逐个截成图片；请检查网络/代理或改用内置本地字体。

## 相关链接

- [上游仓库](https://github.com/presenton/presenton) / [上游 README](https://github.com/presenton/presenton/blob/main/README.md)（功能介绍、API、环境变量完整清单）
- [官方文档](https://docs.presenton.ai/) / [API 文档](https://docs.presenton.ai/v3/get-started/api-introduction)
- [公开路线图](https://github.com/orgs/presenton/projects/2)
- 仓库内补充文档：[演示生成模式](docs/presentation-generation-modes.md)、[Amazon Bedrock 配置](docs/amazon-bedrock.md)、[ChatGPT 模型发现](docs/chatgpt-model-discovery.md)、[多架构镜像构建](docs/multi-docker-build.md)、[资源占用](docs/presenton-resource-usage.md)

---

## 免责声明

本版本基于开源项目 [Presenton](https://github.com/presenton/presenton) 进行二次开发，主要提供中文界面、功能修复及使用体验优化。

原项目采用 Apache License 2.0 开源许可证，相关版权归原权利人所有。本版本为非官方社区维护版本，与原项目开发团队无隶属关系。

本软件按“原样”提供，不提供任何明示或暗示的担保。


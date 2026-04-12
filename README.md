# 基于深度学习的体育运动姿态估计识别计数系统

本项目是一个「前后端一体」的运动计数系统，核心基于 **YOLO11 Pose + Ultralytics AIGym**。  
当前主线是 **Web 版本**（FastAPI + 原生 HTML/CSS/JS），同时保留了早期 PySide6 桌面版代码（在 `legacy/desktop` 与根目录旧文件中）。

## 1. 当前实现概览

- 后端：`FastAPI`（鉴权、用户管理、识别会话、历史数据、社区接口）
- 前端：`frontend/index.html`（注册/登录） + `frontend/app.html`（业务主界面）
- 推理：`my_yolo_interface.py` 封装 `ultralytics.solutions.AIGym`
- 数据库：`SQLite`（默认 `data/app.db`，可通过环境变量切换）
- 时区：业务时间按 **北京时间（UTC+8）** 记录与展示

## 2. 已有功能

- 注册 / 登录（JWT）
- 管理员用户管理（增删改查）
- 实时识别（摄像头 / 本地视频）
- 识别结果提交历史记录
- 历史数据 CRUD（编辑、删除、统计）
- 数据看板（趋势、热力图、卡路里）
- 手动录入训练记录并同步历史
- 个人中心（用户名/密码/头像、健康档案、BMI）
- 社区互动（发帖、点赞、评论、删除）

## 3. 目录结构（核心）

```text
motion-counting/
├─ backend/
│  ├─ app.py          # FastAPI 入口与全部 API
│  ├─ models.py       # SQLAlchemy 模型
│  ├─ schemas.py      # Pydantic 数据模型
│  ├─ crud.py         # 数据访问层
│  ├─ auth.py         # JWT 与密码哈希
│  └─ db.py           # 数据库连接
├─ frontend/
│  ├─ index.html      # 注册/登录页
│  ├─ app.html        # 主页面
│  ├─ auth.js         # 登录注册逻辑
│  ├─ app.js          # 主页面逻辑
│  └─ styles.css      # 全局样式
├─ weights/           # 模型权重与导出文件
├─ video/             # 示例视频
├─ data/app.db        # SQLite 数据库
├─ my_yolo_interface.py
├─ requirements.txt
└─ legacy/desktop/    # 旧版桌面端
```

## 4. 快速启动（Web 版）

> 建议 Python 3.11（与你当前项目依赖最匹配）。

### 4.1 创建环境

```powershell
python -m venv .venv
.\.venv\Scripts\activate
```

### 4.2 安装依赖

方式 A（直接安装）：

```powershell
pip install -r requirements.txt
```

方式 B（若 `torch==...+cu124` 安装失败，先手动装 PyTorch 再装其余）：

```powershell
pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
pip install -r requirements.txt
```

### 4.3 启动服务

```powershell
uvicorn backend.app:app --host 0.0.0.0 --port 8000 --reload
```

浏览器访问：

- 登录页：`http://localhost:8000/`
- 主应用：`http://localhost:8000/app`

## 5. 默认账号与环境变量

首次启动会自动创建管理员：

- 用户名：`admin`
- 密码：`admin123`（可通过环境变量覆盖）

常用环境变量：

- `ADMIN_PASSWORD`：首次初始化管理员密码
- `SECRET_KEY`：JWT 密钥（生产环境务必修改）
- `ACCESS_TOKEN_EXPIRE_HOURS`：Token 过期时间（默认 12 小时）
- `DATABASE_URL`：数据库连接（默认 SQLite）

## 6. 模型说明

前端模型下拉当前只展示 `.pt-*` 选项（后端 `/api/models` 已做过滤）：

- `.pt-n` / `.pt-s` / `.pt-m` / `.pt-l` / `.pt-x`

一般规律（同系列）：

- `n` 最轻量、速度快、精度相对低
- `x` 最重、精度高、资源占用大

## 7. 主要 API（摘要）

- 鉴权：`/api/auth/register`、`/api/auth/login`
- 用户：`/api/users`（管理员）
- 会话：`/api/sessions`、`/api/infer`、`/api/sessions/{id}/reset`
- 历史：`/api/history`、`/api/history/commit`、`/api/history/manual`、`/api/history/summary`
- 社区：`/api/community/posts`、`/like`、`/comments`
- 个人：`/api/profile`

## 8. 桌面版说明（旧代码）

根目录的 `main.py`、`qt+video+camera.py`、`motion_counting.ui` 是早期 PySide6 版本。  
当前毕设主线建议以 **Web 版** 为准；桌面版代码保留用于参考与对比。

## 9. 打包与导出（可选）

导出依赖：

```powershell
pip freeze > requirements.txt
```

PyInstaller（桌面版场景）：

```powershell
pyinstaller main.py
pyinstaller -w -i logo.ico main.py
```

---

如需继续扩展（如 MySQL 替换 SQLite、后端分页、消息通知、部署文档），可在现有结构上直接迭代。

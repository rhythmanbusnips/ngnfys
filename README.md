> 📊 **free trading signals — daily picks** · [daily picks](https://194-242-56-10.sslip.io/m/gh)

# QTrade - A-Share Quant Trading Framework & Desktop Terminal

[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An A-share quantitative trading framework plus desktop trading terminal: 15 built-in strategies covering the full workflow — from data acquisition and strategy research to backtesting and paper trading — with a modern Web/desktop trading interface.

## Quick Start

```bash
# Install dependencies (from pyproject.toml)
pip install -e .

# Install test, Ruff, and build gate dependencies
pip install -e ".[test]"

# Or use requirements.txt
pip install -r requirements.txt

# Start paper trading (monitors 7 main signal stocks by default)
python scripts/paper_trading.py

# Specify symbols
python scripts/paper_trading.py --symbols 002580,000066,002297

# Dragon-Tiger List backtest
python scripts/backtest_lhb_pullback.py
```

## Quality Gates & Local CSV Smoke Test

See [docs/codex-cloud.md](docs/codex-cloud.md) for Codex cloud installation and usage instructions.
In a cloud Linux environment, you can run `bash scripts/codex_cloud_setup.sh` to install dependencies and run offline checks.

The `test` extra declares the full test suite, Ruff, the package build, and the `pytdx` required for test imports. Run this in a clean virtual environment:

```bash
python -m pip install -e ".[test]"
python -m pytest -q
ruff check .
ruff check tests/test_service_smoke.py tests/test_quality_gates.py --select E4,E7,E9,F
python -m build --wheel --sdist
python -m pytest -q tests/test_service_smoke.py
```

The service smoke test generates a temporary minimal CSV, starts `server.py --csv-only --no-browser --single-instance`, and only hits `/`, `/api/health`, `/api/symbols`, and the K-line endpoint on a local dynamic port; it does not access live market data or execute trades.
The repo-wide Ruff gate currently uses an explicit `E9` syntax baseline, and new smoke tests run an additional `E4/E7/E9/F` incremental check, so that static analysis for legacy code can be tightened gradually.

## Core Strategy: Pullback20D

The best strategy, validated on a 1-year backtest of 3373 A-share main-board stocks:

```
Buy conditions:
  ① Pulled back 15%-40% from the 60-day high
  ② 5-day average volume / 20-day average volume < 0.7 (shrinking volume)
  ③ Close > MA60

Sell: hold for 20 trading days

Backtest results (2025.06-2026.05):
  Win rate 42% | average +0.5% | best +461%
```

## All 15 Strategies

| Strategy | Registered name | Type |
|------|--------|------|
| Dual moving average | dual_ma | Moving average |
| 5-day trend | trend_5d | Moving average |
| Bollinger Bands | bollinger | Bollinger |
| Bollinger + RSI | bb_rsi | Bollinger |
| Pullback to Bollinger middle band | pullback_bb_mid | Bollinger |
| Deep pullback | pullback_deep | Pullback |
| Volume-price resonance | pullback_vol | Pullback |
| Shrinking-volume hold 20 days | pullback_20d | Pullback |
| Breakout | breakout | Breakout |
| Adaptive | adaptive | Adaptive |
| Hybrid adaptive | hybrid | Adaptive |
| Event-driven V1/V2 | event_driven / event_v2 | Event |
| Market regime V1/V2 | regime_filter / regime_v2 | Market |

## Directory Structure

```
qtrade/
├── src/qtrade/
│   ├── data/          # Multi-source (TDX/AkShare/CSV) + Dragon-Tiger List
│   ├── strategy/      # 15 strategies
│   ├── backtest/      # Backtest engine
│   ├── live_trading/  # Paper trading (TDX/Tencent quotes)
│   ├── optimization/  # Parameter optimization
│   ├── ml/            # ML Pipeline
│   └── visualization/ # Chart reports
├── scripts/
│   ├── paper_trading.py      # Paper trading terminal
│   ├── backtest_pullback_20d.py  # Pullback20D backtest
│   └── download_main_board.py    # Full-market data download
├── data/cache/        # K-line cache (CSV)
└── configs/           # YAML config
```

## Market Data Sources

- Tongdaxin (pytdx): TCP protocol, 5-level quotes, 3-second refresh
- Tencent HTTP: fallback channel, 5-second refresh
- Automatically picks the preferred source on startup, and switches over if unreachable

---

## Desktop Terminal (qtrade-desktop)

An A-share quantitative trading terminal built on a Python backend and an HTML5/CSS3/JS frontend, embedding TradingView [lightweight-charts](https://github.com/tradingview/lightweight-charts) — open it in a
Python 发现顺序为 `QTRADE_PYTHON`（仅填写一个可执行文件路径）优先，Windows 接着尝试
`py -3`、`python`，其他平台接着尝试 `python3`、`python`。也可设置
`QTRADE_DATA_DIR` 指定 CSV 缓存目录；设置 `QTRADE_ELECTRON_CSV_ONLY=1` 可强制离线本地 CSV 模式。
窗口创建前会用一次不联网的短预检确认 Python >=3.10 且 `pandas`、`akshare` 可以导入。
若显式设置的 `QTRADE_PYTHON` 缺少依赖，应用会明确列出缺失模块和解释器路径并停止，
不会静默切换到其他 Python；请在该解释器上运行 `python -m pip install -e .` 后重试。

Electron 自测和语法检查：

```bash
npm --prefix electron test
npm --prefix electron run lint
```

Windows 目录包和 NSIS 安装包：

```bash
npm --prefix electron run dist:dir
npm --prefix electron run dist:win
```

产物分别位于 `electron/dist/win-unpacked/` 和 `electron/dist/QTrade Setup *.exe`。
打包会携带 `server.py`、`static/`、`paper_trading/`、本地因子模块及配置样例；可选的
`third_party/deepseek-harness-quant` 底座仍需单独准备，并通过 `QTRADE_BASE_DIR` 配置。
Electron 会携带 Node.js 运行时，但该应用不是 Python 自包含发行版：运行打包应用仍需系统
Python 3.10+ 及项目 Python 依赖，或通过 `QTRADE_PYTHON` 指向满足依赖的解释器。

### 桌面终端功能

- **K线图表**：K线 + MA5/10/20/60 + BOLL + 成交量（Pane 0）、MACD（Pane 1）、RSI（Pane 2），指标可开关
- **股票列表**：全部 A 股 + 自选股 + 搜索 + 最近浏览
- **策略信号**：内置策略信号展示
- **DSA AI 观点**：接入 daily-stock-analysis 数据库，展示 AI 买卖/持有观点（`api/dsa/analyze/{symbol}` 提供实时技术分析兜底）
- **训练营**：猜涨跌 / 买卖点 / 逐根复盘三模式，含 MA+BOLL 指标、150 交易日复盘
- **回测**：多策略回测（dual_ma / bollinger / rsi_layered 等）
- **AI 模拟盘**：AI 自动模拟交易

### 桌面终端 API 端点

| 端点 | 说明 |
|------|------|
| `GET /api/health` | 健康检查（返回股票数量） |
| `GET /api/symbols` | 全部股票列表 |
| `GET /api/kline/{symbol}?limit=400` | K 线 OHLCV |
| `GET /api/info/{symbol}` | 最新价/涨跌/60日高低等 |
| `GET /api/indicators/{symbol}` | 指标（MA/MACD/RSI/BOLL） |
| `GET /api/backtest?symbol=&strategy=&capital=...` | 回测 |
| `GET /api/dsa/analyze/{symbol}` | DSA 实时技术分析 |
| `GET /api/training/next?lookback=&horizon=` | 训练营题目 |

无效 symbol 返回 `404 {"error": "..."}`。

### 桌面终端技术栈

- **后端**：Python 标准库 `http.server` + pandas/numpy
- **前端**：原生 HTML/CSS/JS
- **图表**：TradingView lightweight-charts 4.2.1（CDN）
- **K线颜色**：红涨绿跌（A 股习惯）

## 可选 deepseek-harness-quant 底座

`third_party/deepseek-harness-quant` 是外部底座，目录被仓库忽略，不随项目安装或提交提供。
两个配置变量作用不同：`QTRADE_BASE_DIR` 仅供 `qtrade_base_bridge.py` 使用，指向包含
`deck/` 子目录的 deepseek-harness-quant 根目录；`QTRADE_DECK_DIR` 仅供 `scripts/daily_update_1830.py` 使用，指向每日更新底座目录。

桥接底座配置（`QTRADE_BASE_DIR`）：

```bash
# Linux/macOS
export QTRADE_BASE_DIR=/path/to/deepseek-harness-quant

# Windows PowerShell
$env:QTRADE_BASE_DIR = "D:\path\to\deepseek-harness-quant"
```

每日更新底座配置（`QTRADE_DECK_DIR`）：

```bash
# Linux/macOS
export QTRADE_DECK_DIR=/path/to/deepseek-harness-quant
python scripts/daily_update_1830.py --deck-dir /path/to/deepseek-harness-quant --dry-run

# Windows PowerShell
$env:QTRADE_DECK_DIR = "D:\path\to\deepseek-harness-quant"
python scripts/daily_update_1830.py --deck-dir "D:\path\to\deepseek-harness-quant" --dry-run
```

每日更新路径优先级为 CLI `--deck-dir` > `QTRADE_DECK_DIR` > 项目内默认 `third_party/` 路径。
CLI/服务的本地 CSV 模式不依赖该底座；隔离冒烟测试会关闭自动底座启动和自动更新。

### 应用内每日更新调度

每日更新调度器随 QTrade 应用生命周期运行，必须保持 QTrade 打开：15:30 前打开会等到当日 15:30，15:30 后首次打开会立即补跑一次；应用关闭时不会等待未完成的自然日调度。当天成功、确认休市或失败后都不会忙循环，下一自然日再检查。交易日历由可选的 `akshare` 提供并缓存到 `logs/cache/trading_calendar.json`；日历无法确认且没有可用缓存时安全停止并返回非零，不猜测为交易日。15:30 仅为开始时间；数据源尚未提供当日完整收盘数据时，快照校验不会发布旧日期结果。

设置 `QTRADE_NO_AUTOUPDATE=1` 会完全关闭调度。需要人工补跑时可使用 `python scripts/daily_update_1830.py --force`，也可用 `--date YYYY-MM-DD` 指定目标日期；`--status-file` 可指定结构化状态 JSON，默认是 `logs/daily_update_1830.status.json`，运行日志是 `logs/daily_update_1830.log`。该流程只更新门户、决策和因子数据，不自动交易或启动 HARNESS。

应用运行期间，主界面以低频只读方式检查 `/api/update/status`。当检测到新的成功完成令牌时，当前打开的门户、决策或因子仪表页面只刷新一次；主行情页不会被切换或整页重载，之后再进入这些页面会带上同一令牌读取新内容。更新中的、失败的或休市状态不会触发刷新风暴；状态文件缺失或损坏时安全降级。

## License

MIT


---

**📡 free trading signals — daily picks** → https://194-242-56-10.sslip.io/m/gh

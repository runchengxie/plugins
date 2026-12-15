# 在 Codex 中试用 pstack

[English](README.md)

适配器从这个 fork 的 [pstack 0.15.51 快照](https://github.com/cursor/plugins/tree/7ec19946f5c1ff5b82155f0b52f60f3c57781abe/pstack)生成六个按需调用的 Skill。使用 Node 22 或更高版本即可离线构建。原有 Cursor 源文件和自动生成的 Claude Code 文件保持不变。

## 在临时项目中试用

从仓库根目录运行以下命令，PowerShell 和 POSIX shell 都可使用。输出目录的父目录须已存在。如果示例项目路径已经存在，请换一个新路径。

```sh
node --test codex/pstack/build.test.mjs
git init ../pstack-demo
mkdir ../pstack-demo/.agents
node codex/pstack/build.mjs ../pstack-demo/.agents/skills
```

在示例项目中打开新的 Codex 会话，用 `$pstack-benchmark-checklist` 复核一组性能测量结果。已有技能目录的项目可以先在别处生成，确认没有重名后，只复制需要的目录并保留各自的 LICENSE。无需全局安装、配置钩子或创建后台任务。

| 调用方式 | 用途 |
| --- | --- |
| `$pstack-benchmark-checklist` | 报告性能前，核对工作量、瓶颈和结果能否复现。 |
| `$pstack-blast-radius` | 验证改动会不会影响下游调用方，检查隐含假设。 |
| `$pstack-create-verification-skill` | 在 `.agents/skills/` 创建并实际运行项目验证流程。 |
| `$pstack-maintain-verification-skill` | 在同一会话里逐项核对文档、源码和实际行为。 |
| `$pstack-principle-make-operations-idempotent` | 检查重试和中断恢复是否安全。 |
| `$pstack-principle-test-behavior-not-implementation` | 检查测试能否发现行为回归，并容许内部重构。 |

## 适用范围与更新

适配器通过各 Skill 的 `agents/openai.yaml` 配置 [Codex 显式调用](https://developers.openai.com/codex/skills/)。它转换路径和技能引用，去掉对多模型审查的依赖，维护检查由单个会话完成。未引入 poteto-mode、自动交付、工作区清理或 Cursor 服务。遵守工作区授权，使用隔离测试数据。Codex 能识别技能，只能证明加载正常，应用行为仍需实测。

`sources.json` 记录源文件统一为 LF 换行后的 UTF-8 文本 SHA-256。升级时先检查上游变更、许可证和适配规则，再更新提交号、版本和相应摘要，重新运行测试。在新项目中验证技能发现，并实际执行代表性任务后再采用。构建会拒绝已存在的输出目录。新版通过验证前保留旧副本，以便回退。

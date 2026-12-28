import type { ImmersiveCopy } from "./pt"

export const copy: ImmersiveCopy = {
  label: "走进系统内部",
  exit: "退出",
  stations: "站点",
  keys: "← → 或 1 到 5",
  station: {
    boot: "boot",
    projects: "项目",
    stack: "技术栈",
    experience: "经历",
    contact: "联系",
  },
  about: {
    boot: "这是我心目中自己参与构建的系统：请求进入、排队、处理，然后保存。这是一幅插图，并不是某个真实系统的结构图。",
    projects: "每个卡带代表一个项目，颜色表示它当前的状态。",
    stack:
      "worker 负责处理，数据库分层保存，缓存快速响应。这些是我构建各个部分所用的工具。",
    experience: "日志墙：每个职位是一条记录，从最新到最早。",
    contact: "每条消息都从网关进入，并在队列中等待处理。",
  },
  choose: "选择一个项目",
  load: "加载 3D",
  failed: "3D 未能启动：静态画面",
  gate: {
    "less-motion": "已开启减少动态效果：静态画面",
    "no-webgl2": "此浏览器不支持 WebGL2：静态画面",
  },
}

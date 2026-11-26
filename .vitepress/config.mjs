import { defineConfig } from 'vitepress'
import topicSidebars from './navigation.json' with { type: 'json' }

const sidebar = { ...topicSidebars }
for (const navigation of Object.values(topicSidebars)) {
  for (const group of navigation) {
    for (const article of group.items ?? []) sidebar[article.link] = navigation
  }
}

export default defineConfig({
  srcDir: './docs',
  rewrites(id) {
    return id.replace(/^posts\/[a-z0-9-]+\/\d{2,}-([a-z0-9-]+)\.md$/, 'posts/$1/index.md')
  },
  title: 'muzhi',
  description: 'P4、DPDK、FPGA、ns-3、RDMA、C++ 和工具笔记',
  lang: 'zh-CN',
  appearance: 'force-dark',
  markdown: {
    html: false,
    math: true,
    config(markdown) {
      // Keep editorial comments in the source without displaying them as text.
      markdown.core.ruler.before('block', 'editorial_comments', state => {
        state.src = state.src.replace(/^<!--[\s\S]*?-->[ \t]*$/gm, '')
      })
    },
  },
  themeConfig: {
    sidebar,
    outline: { label: '本页目录' },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索笔记', buttonAriaLabel: '搜索笔记' },
          modal: { noResultsText: '没有找到匹配的笔记', resetButtonTitle: '清除搜索' },
        },
      },
    },
  },
})

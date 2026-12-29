import DefaultTheme from 'vitepress/theme-without-fonts'
import FoundryLayout from './FoundryLayout.vue'
import SwaggerUI from './components/SwaggerUI.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: FoundryLayout,
  enhanceApp({ app }) {
    app.component('SwaggerUI', SwaggerUI)
  },
}

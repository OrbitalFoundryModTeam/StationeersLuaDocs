<script setup lang="ts">
// Shared by StationeersLuaDocs and ScriptedScreensDocs: keep both copies the same.
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'

const { Layout } = DefaultTheme
const { site } = useData()
const docs = [
  { name: 'StationeersLua', url: 'https://stationeerslua.orbitalfoundry.cc/' },
  { name: 'ScriptedScreens', url: 'https://scriptedscreens.orbitalfoundry.cc/' },
]
</script>

<template>
  <Layout>
    <template #layout-top>
      <nav class="foundry-bar" aria-label="Orbital Foundry sites">
        <a class="foundry-brand" href="https://orbitalfoundry.cc/" aria-label="Orbital Foundry">
          <img src="/foundry/orbit.svg" alt="" width="28" height="24"><span>Orbital Foundry</span>
        </a>
        <a
          v-for="doc in docs"
          :key="doc.name"
          :href="doc.url"
          :aria-current="doc.name === site.title ? 'true' : undefined"
        >{{ doc.name }}</a>
      </nav>
    </template>
    <template #home-hero-info-before>
      <p class="foundry-eyebrow">Orbital Foundry docs</p>
    </template>
  </Layout>
</template>

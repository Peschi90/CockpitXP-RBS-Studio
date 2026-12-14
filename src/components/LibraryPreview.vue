<script setup lang="ts">
import { shallowRef, watch } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { Monitor } from "@lucide/vue";
import RbsCanvas from "./RbsCanvas.vue";
import { createSimulation } from "../core/simulator";
import { parseRbs, type RbsDocument } from "../core/xml";
import type { LibraryEntry } from "../core/editor";

const props = defineProps<{ entry: LibraryEntry }>();
const sim = createSimulation();
sim.enabled = false;
const preview = shallowRef<{
  doc: RbsDocument;
  assets: Record<string, string>;
} | null>();
watch(
  () => props.entry.path,
  (path, _previous, onCleanup) => {
    preview.value = undefined;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const [source, assets] = await invoke<[string, Record<string, string>]>(
          "preview_document",
          { path },
        );
        if (active) preview.value = { doc: parseRbs(source), assets };
      } catch {
        if (active) preview.value = null;
      }
    }, 160);
    onCleanup(() => {
      active = false;
      clearTimeout(timer);
    });
  },
  { immediate: true },
);
</script>

<template>
  <figure class="library-preview">
    <div class="library-preview-screen">
      <RbsCanvas
        v-if="preview"
        :key="entry.path"
        :doc="preview.doc"
        :assets="preview.assets"
        :sim="sim"
        :selected="[]"
        :zoom="1"
        :grid="false"
        :snap="false"
        :busy="false"
        preview
        embedded
        aria-hidden="true"
      />
      <span v-else class="library-preview-message" role="status">
        <Monitor :size="18" aria-hidden="true" />
        {{
          preview === null
            ? "Vorschau nicht verfügbar"
            : "Vorschau wird geladen…"
        }}
      </span>
    </div>
    <figcaption :title="entry.name">{{ entry.name }}</figcaption>
  </figure>
</template>

<style scoped>
.library-preview {
  flex: none;
  margin: 0 12px 6px;
  padding: 5px;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
}
.library-preview-screen {
  height: 100px;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--inset);
  border-radius: 3px;
  pointer-events: none;
}
.library-preview-screen :deep(.canvas-viewport),
.library-preview-screen :deep(.artboard-shell),
.library-preview-screen :deep(.artboard) {
  width: 100% !important;
  height: 100% !important;
  margin: 0;
  box-shadow: none;
}
.library-preview-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 10px;
}
figcaption {
  padding: 5px 3px 1px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  color: var(--text-secondary);
}
</style>

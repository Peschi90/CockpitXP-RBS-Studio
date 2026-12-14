<script lang="ts">
import {
  Braces,
  CarFront,
  ChartNoAxesColumnIncreasing,
  ContactRound,
  Flag,
  Fuel,
  Hash,
  History,
  Hourglass,
  IdCard,
  Image,
  ListOrdered,
  Minus,
  RectangleHorizontal,
  Route,
  Square,
  Star,
  Table2,
  Timer,
  TriangleAlert,
  Type,
  UserRound,
} from "@lucide/vue";
import type { Component } from "vue";
import type { catalog } from "../core/catalog";

interface Preview {
  icon: Component;
  sample?: string;
  shape?: "solid" | "outline" | "round" | "round-outline" | "line";
  bar?: number;
}

const previews = {
  datagrid: { icon: Table2, sample: "Runde 24" },
  text: { icon: Type, sample: "Neuer Text" },
  box: { icon: Square, shape: "solid" },
  rechteck: { icon: Square, shape: "outline" },
  roundbox: { icon: RectangleHorizontal, shape: "round" },
  roundrechteck: { icon: RectangleHorizontal, shape: "round-outline" },
  linie: { icon: Minus, shape: "line" },
  bitmap: { icon: Image },
  fahrer: { icon: UserRound, sample: "Mia Müller" },
  fahrersn: { icon: IdCard, sample: "MIA" },
  fahrzeug: { icon: CarFront, sample: "Porsche 911" },
  position: { icon: ListOrdered, sample: "P 2" },
  slot: { icon: Hash, sample: "3" },
  bildfahrer: { icon: ContactRound },
  bildfahrzeug: { icon: CarFront },
  bildueberaddon: { icon: Image },
  runde: { icon: History, sample: "24" },
  rundenzeit: { icon: Timer, sample: "12,684" },
  schnellsterunde: { icon: Star, sample: "12,421" },
  histrundenzeit: { icon: History, sample: "12,916" },
  abstand: { icon: Timer, sample: "+0,842" },
  sektorzeit: { icon: Timer, sample: "4,126" },
  rennzeit: { icon: Timer, sample: "02:35" },
  restrennzeit: { icon: Hourglass, sample: "07:25" },
  status: { icon: Flag, sample: "RENNEN" },
  rennbahn: { icon: Route, sample: "Clubstrecke" },
  tankinhalt: { icon: Fuel, sample: "68 %" },
  tankbar: { icon: Fuel, bar: 68 },
  tankStopps: { icon: Fuel, sample: "2" },
  boxenstrafe: { icon: TriangleAlert, sample: "+5 s" },
  addonVariable: { icon: Braces, sample: "Vorschautext" },
  symbole_einaus: { icon: Flag },
  progressbar: { icon: ChartNoAxesColumnIncreasing, bar: 45 },
} satisfies Record<
  (typeof catalog)[number][0] | "roundrechteck" | "bildueberaddon",
  Preview
>;

const previewByTag = new Map<string, Preview>(
  Object.entries(previews).map(([tag, preview]) => [
    tag.toLowerCase(),
    preview,
  ]),
);
</script>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ tag: string; compact?: boolean }>();
const preview = computed<Preview>(() => {
  const known = previewByTag.get(props.tag.toLowerCase());
  if (known) return known;
  if (props.tag.startsWith("bild")) return { icon: Image };
  return { icon: Braces };
});
</script>

<template>
  <span class="element-preview" :class="{ compact }" aria-hidden="true">
    <span v-if="preview.shape" class="element-shape" :class="preview.shape" />
    <template v-else>
      <component
        v-if="!compact || !preview.bar"
        :is="preview.icon"
        :size="compact || preview.sample || preview.bar ? 13 : 22"
      />
      <span v-if="preview.sample && !compact" class="element-value">{{
        preview.sample
      }}</span>
      <span v-else-if="preview.bar" class="element-bar"
        ><span :style="{ width: preview.bar + '%' }"
      /></span>
    </template>
  </span>
</template>

<style scoped>
.element-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  min-height: 30px;
  padding: 3px 4px;
  border-radius: 4px;
  background: var(--accent-dim);
  color: var(--accent-text);
}
.compact {
  width: 24px;
  height: 24px;
  min-height: 0;
  padding: 0;
}
.element-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font:
    600 10px/1.4 Consolas,
    monospace;
}
.element-bar {
  width: min(42px, 60%);
  height: 6px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--surface-raised);
}
.compact .element-bar {
  width: 15px;
}
.element-bar > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
}
.element-shape {
  width: 34px;
  height: 15px;
  border: 1px solid currentColor;
}
.compact .element-shape {
  width: 13px;
  height: 9px;
}
.element-shape.solid,
.element-shape.round,
.element-shape.line {
  background: currentColor;
}
.element-shape.round,
.element-shape.round-outline {
  border-radius: 5px;
}
.element-shape.line {
  height: 2px;
  border: 0;
  border-radius: 2px;
}
</style>

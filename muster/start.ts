import { mount } from "svelte";
import "../src/lib/stil/grund.css";
import { klang } from "../src/lib/klang/klang.svelte";
import Muster from "./Muster.svelte";

void klang.vorbereiten();
mount(Muster, { target: document.body });

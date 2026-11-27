/**
 * Game settings the admin controls (for now: which themes are on).
 *
 * Kept in one small JSON file under DATA_DIR, written atomically (to a temp
 * file, then renamed) so a crash mid-write never leaves it half-written.
 * Once the database is connected this module keeps the same interface and
 * reads and writes a settings table instead.
 */
import fs from "node:fs";
import path from "node:path";
import { normaliseThemeSettings, type ThemeSettings } from "../shared/themes";

interface Stored {
  themes: ThemeSettings;
}

export class SettingsStore {
  private file: string;
  private data: Stored;

  constructor(dir = process.env.DATA_DIR ?? path.resolve("data")) {
    this.file = path.join(dir, "settings.json");
    this.data = this.load();
  }

  private load(): Stored {
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, "utf8")) as Partial<Stored>;
      return { themes: normaliseThemeSettings(raw.themes) };
    } catch {
      return { themes: normaliseThemeSettings(undefined) };
    }
  }

  private save() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
    fs.renameSync(tmp, this.file);
  }

  get themes(): ThemeSettings {
    return this.data.themes;
  }

  /** Replaces the theme settings (cleaned first) and returns what was stored. */
  setThemes(next: unknown): ThemeSettings {
    this.data = { ...this.data, themes: normaliseThemeSettings(next) };
    this.save();
    return this.data.themes;
  }
}

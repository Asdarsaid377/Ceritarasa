# UI Registry

Dokumen hidup. Di-update setiap kali sebuah component selesai dibuat. **Baca file ini sebelum membangun component baru** — cocokkan dengan pola yang sudah ada sebelum menciptakan pola baru.

---

## Cara Pakai

Sebelum membangun component apapun:

1. Cek apakah component serupa sudah ada di daftar bawah
2. Jika ada — pakai component yang sama atau extend props-nya. Cocokkan kelasnya persis
3. Jika belum ada — build mengikuti `ui-workflow.md`, `ui-rules.md`, dan `ui-tokens.md`, lalu tambahkan ke sini

Setelah membangun component apapun — update file ini dengan format entry di bawah.

---

## Format Entry

```markdown
### NamaComponent
- **Path:** components/<folder>/NamaComponent.tsx
- **Dipakai di:** /route yang memakai
- **Referensi desain:** context/designs/<file>.png (atau "tanpa referensi — keputusan tercatat di progress-tracker")
- **Pola kelas kunci:** bg-card border border-border rounded-2xl p-6
- **Catatan:** varian, props penting, batasan
```

---

## Components

### Button (shadcn/ui)
- **Path:** components/ui/button.tsx
- **Dipakai di:** belum dipakai
- **Referensi desain:** tanpa referensi — primitive shadcn bawaan (style base-nova), belum dimodifikasi
- **Pola kelas kunci:** varian `default` = `bg-primary text-primary-foreground`; `outline` = `border-border bg-background`
- **Catatan:** varian `default | outline | secondary | ghost | destructive | link`, ukuran `xs | sm | default | lg | icon*`. Dasar `@base-ui/react/button`

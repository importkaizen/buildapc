<div align="center">

<br>

# 🧩 RigLab

### Build a PC in 3D. Then assemble it with your own hands.

A browser-based PC builder and assembly simulator. Pick parts, check they fit, then latch the CPU, seat the RAM, mount the cooler and power it on.

<br>

[![Launch RigLab](https://img.shields.io/badge/%E2%96%B6%20%20LAUNCH%20RIGLAB-8c65ff?style=for-the-badge)](https://importkaizen.github.io/buildapc/)

![Parts](https://img.shields.io/badge/parts-4%2C678-b8a1ff?style=flat-square&labelColor=15161b)
![Categories](https://img.shields.io/badge/categories-8-b8a1ff?style=flat-square&labelColor=15161b)
![Single file](https://img.shields.io/badge/single-HTML%20file-b8a1ff?style=flat-square&labelColor=15161b)
![Dependencies](https://img.shields.io/badge/dependencies-none-b8a1ff?style=flat-square&labelColor=15161b)
![Offline](https://img.shields.io/badge/works-offline-b8a1ff?style=flat-square&labelColor=15161b)

<br>

<img src="assets/catalog.webp" alt="RigLab parts catalog with compatibility filtering and build summary" width="860">

</div>

<br>

## ✨ What it does

|  |  |
|---|---|
| 🔎 **Huge parts catalog** | 4,678 parts across CPU, motherboard, graphics card, memory, storage, cooler, power supply and case. Search, filter by brand or spec, and sort by price. |
| ✅ **Compatibility checking** | Incompatible parts are hidden by default. Switch the filter off to see conflicts like socket, memory type, radiator or GPU clearance, and power supply wattage. |
| 🧊 **Interactive 3D** | Orbit, zoom and rotate any part. Change the lighting, or explode a finished build apart. |
| 🛠️ **Hands-on assembly** | Drag, hold and trace through every step, with on-screen guides and undo. Steps adapt to your case and parts. |
| ⚡ **Power-on self-test** | Finish the build and boot it in a simulated POST. |
| 💾 **Saved builds** | Keep partial or finished parts lists right in your browser. |

<br>

<div align="center">
<img src="assets/inspect.webp" alt="Inspecting a Ryzen 7 9800X3D in the 3D viewer" width="860">
<br>
<sub>Select any part to inspect it in 3D before you add it.</sub>
</div>

<br>

## 🚀 Get started

**Online.** Open the [live site](https://importkaizen.github.io/buildapc/).

**Offline.** Download [`RigLab-Full.html`](RigLab-Full.html) and open it in any current browser. There is nothing to install and no build step. The app makes no network requests.

> Saves are stored in your browser, so they stay on the device and address where you made them. The file on disk and the live site keep separate saves.

<br>

## 🎮 How it works

| | Step | What you do |
|:-:|---|---|
| **1** | **Choose parts** | Fill eight slots. Pick a category, filter or search, and press Add. Leave *Compatible only* on, or turn it off to see why something conflicts. |
| **2** | **Assemble** | Press *Start assembly* and follow the guides. Refocus resets the camera, Undo reverses one action, and Restart keeps your parts list. |
| **3** | **Power on** | Complete the build and run the simulated self-test. |

On a small screen, use the category tabs and the Build button.

<br>

## ⚠️ Good to know

RigLab is a guided simulation, not an engineering tool. Torque, pressure, paste volume and cable paths are approximated, and the 3D models are simplified, original artwork rather than exact product replicas. Prices are illustrative USD figures from a static catalog, with no live pricing or inventory. Compatibility checks cover only RigLab's own catalog and don't model thermals, memory overclocking or electrical behavior.

For a real build, follow the manuals for your exact components. Sockets, brackets, headers and cables differ between products, and the connectors shown here are schematic. Only use cables approved for your specific power supply.

<br>

## 🔄 Deployment

A GitHub Actions workflow publishes the site to GitHub Pages on every push to `main`, serving `RigLab-Full.html` as the home page. To update the app, replace `RigLab-Full.html` and push.

<br>

## 🙏 Credits

- Additional catalog records are adapted from the [PC Part Dataset](https://github.com/docyx/pc-part-dataset) (23 July 2025) by Doc Oliver, used under the MIT License. The original data was collected from PCPartPicker. Model profiles and simulated values are RigLab additions. No endorsement or live pricing is implied. The full license text is in the source of `RigLab-Full.html`.
- The category workflow follows the [PCPartPicker builder](https://pcpartpicker.com/list/).

<details>
<summary><b>📚 Assembly and specification references</b></summary>

<br>

**Assembly**

- [ASUS processor installation](https://www.asus.com/uk/support/faq/1047659/)
- [MSI MAG B650 Tomahawk WiFi manual](https://download-2.msi.com/archive/mnu_exe/mb/MAGB650TOMAHAWKWIFI.pdf)
- [Crucial M.2 drive installation](https://www.crucial.com/content/dam/crucial/ssd-products/t700/install-guide/crucial-t700-pcie-gen5-nvme-m2-ssd-install-guide.pdf)
- [Noctua NH-D15S installation manual](https://noctua.at/pub/media/blfa_files/manual/noctua_nh_d15s_manual_en_web_v2.pdf)
- [NZXT Kraken Elite manual](https://cdn-g.nzxt.com/dl/1682007785-cooling_kraken-elite_digital-manual_en_230221.pdf)

**Specifications**

- [NVIDIA GeForce comparison](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)
- [Fractal North clearance](https://support.fractal-design.com/support/solutions/articles/4000189454-north-gpu-compatibility)
- [Lian Li O11 Vision Compact](https://lian-li.com/product/o11-vision-compact/)
- [Corsair FRAME 4000D RS ARGB](https://www.corsair.com/ca/en/p/pc-cases/cc-9011296-ww/frame-4000d-rs-argb-modular-mid-tower-pc-case-cc-9011296-ww)
- [Gigabyte Radeon RX 9070 XT Gaming OC](https://www.gigabyte.com/au/Graphics-Card/GV-R9070XTGAMING-OC-16GD/sp)
- [MSI Z890 Tomahawk](https://www.msi.com/Motherboard/MAG-Z890-TOMAHAWK-WIFI/Specification)
- [NZXT H9 Flow 2023 clearances](https://support.nzxt.com/hc/en-us/articles/37840024628891-H9-2023-Series-Specs)
- [NZXT H5 Flow 2024 radiator support](https://support.nzxt.com/hc/en-us/articles/47060012674203-What-radiator-sizes-does-the-H5-Flow-2024-support)
- [NZXT H5 Flow GPU clearance](https://nzxt.com/en-intl/products/h5-flow)
- [MSI MAG B650 Tomahawk WiFi](https://www.msi.com/Motherboard/MAG-B650-TOMAHAWK-WIFI/Specification)
- [MSI MAG Z790 Tomahawk WiFi](https://www.msi.com/Motherboard/MAG-Z790-TOMAHAWK-WIFI/Specification)
- [MSI MAG Z790 Tomahawk WiFi DDR4](https://www.msi.com/Motherboard/MAG-Z790-TOMAHAWK-WIFI-DDR4/Specification)
- [AMD Ryzen 7 9800X3D](https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9800x3d.html)
- [AMD Ryzen 5 7600](https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600.html)
- [Intel Core i5-13600K](https://www.intel.com/content/www/us/en/products/sku/230493/intel-core-i513600k-processor-24m-cache-up-to-5-10-ghz/specifications.html)
- [GeForce RTX 4070 family](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/)
- [GeForce RTX 4080 family](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4080-family/)
- [GeForce RTX 4090](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/)

</details>

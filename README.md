# RigLab

**Build a PC in 3D, then assemble it with your own hands.**

RigLab is a browser-based PC builder and assembly simulator. Pick parts, see what fits together, preview the finished rig in 3D, then put it together step by step: latch the CPU into its socket, seat the RAM, mount the cooler, route the cables, and run a simulated power-on self-test.

### [Launch RigLab](https://importkaizen.github.io/buildapc/)

## Features

- **Large, searchable parts catalog** across eight categories (CPU, motherboard, memory, graphics card, storage, cooler, power supply and case), with brand and spec filters and price sorting.
- **Compatibility checking.** Incompatible parts are hidden by default. Switch the filter off to see why a part conflicts, such as socket, memory type, radiator or GPU clearance, and power supply wattage.
- **Interactive 3D preview.** Orbit, zoom, rotate individual parts, change the lighting or explode the build apart.
- **Guided hands-on assembly.** Drag, hold and trace through each step, with on-screen guides, undo and restart. Steps change with your case and parts.
- **Power-on self-test** at the end of the build.
- **Saved builds.** Partial or finished parts lists are saved in your browser.
- **Works offline.** The whole app is a single HTML file with no dependencies and no network requests.

## Getting started

**Online:** open the [live site](https://importkaizen.github.io/buildapc/).

**Offline:** download [`RigLab-Full.html`](RigLab-Full.html) and open it in any current browser. There is nothing to install or build.

Saves live in your browser's storage, so they stay on the device and address where you made them. Opening the file from disk and using the live site keep separate saves.

## How to use it

1. **Choose parts.** Start with the eight empty slots. Pick a category, filter or search, and press Add. The list advances to the next empty category.
2. **Check fit.** Leave "Compatible only" on, or turn it off to see conflicts. Once every slot is full, inspect the build in 3D.
3. **Assemble.** Press Start assembly and follow the guides: drag, hold and trace as prompted. Refocus resets the camera, Undo reverses one action, and Restart keeps your parts list.
4. **Power on.** Finish the build and run the simulated self-test.

On a small screen, use the category tabs and the Build button.

## Good to know

RigLab is a guided simulation, not an engineering tool. Torque, pressure, paste volume and cable paths are approximated, and the 3D models are simplified, original artwork rather than exact product replicas. Prices are illustrative USD figures, and the catalog is static, with no live pricing or inventory. Compatibility checks cover only RigLab's own catalog and don't model thermals, memory overclocking or electrical behavior.

For a real build, follow the manuals for your exact components. Sockets, brackets, headers and cables differ between products, and the connectors shown here are schematic. Only use cables approved for your specific power supply.

## Deployment

A GitHub Actions workflow publishes the site to GitHub Pages on every push to `main`, serving `RigLab-Full.html` as the home page. To update the app, replace `RigLab-Full.html` and push.

## Credits

- Additional catalog records are adapted from the [PC Part Dataset](https://github.com/docyx/pc-part-dataset) (23 July 2025) by Doc Oliver, used under the MIT License. The original data was collected from PCPartPicker. Model profiles and simulated values are RigLab additions. No endorsement or live pricing is implied. The full license text is in the source of `RigLab-Full.html`.
- The category workflow follows the [PCPartPicker builder](https://pcpartpicker.com/list/).

<details>
<summary>Assembly and specification references</summary>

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

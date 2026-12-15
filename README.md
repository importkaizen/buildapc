# RigLab

RigLab is a client-side 3D PC configuration and assembly simulator. It contains 120 component choices, an empty parts list, searchable category filters, guided installation, local saves and a simulated power-on self-test.

## Run

The standalone RigLab.html opens directly in a current browser. It bundles the same scripts, styles, and component images as the modular site. The modular version runs on any static HTTP server that serves the contents of dist as its root. For example, from this directory with Python 3 installed, run the following command and open http://localhost:8000 in a browser.

    python -m http.server 8000 --directory dist

Only the optional development commands require Node. Browser runtime has no external dependencies and makes no requests to outside services. Builds, settings and assembly progress live in browser storage. File-mode storage availability varies by browser. Use a consistent web origin for durable saves.

## Try it

1. Begin with eight empty slots. Add a CPU or choose another category from the parts list. The selected row advances to the next empty category. On a small screen, use the category tabs and the Build button.
2. Filter by brand or specification, search by model, and sort by price. Select the product name or image to rotate the individual component. Add selects it. The X in your parts list removes it. You can save a partial list.
3. Compatible only is enabled by default. Turn it off to see conflicts. For example, try an AM4 CPU with DDR5, a 360 mm top radiator in an H5 Flow, or a 358 mm graphics card in a North TG. When all slots are filled, review the 3D preview, explore lighting or use exploded view.
4. Start assembly. Drag the lever tip away from its hook, then lift the arm. Lift the load plate if your socket has one. Rotate the loose processor clockwise to match the corner triangles. Drag it onto the socket and hold until the ring fills. Close and latch the socket.
5. Spread the indicated DIMM latches. Drag a module from the tray. To seat it, drag from one end to the other and keep holding. Each stick has a separate procedure. Access the M.2 slot before installing the cooler. The retaining hardware varies with the board profile.
6. Trace the screw circle in the indicated direction. Progress is retained across regrips until you finish or leave the operation. Cooler fasteners use alternating passes. For paste, hold and release in the green band. Factory-compound kits skip dispensing.
7. Fit the standoffs and fasten the board. The sequence changes with chassis layout. With a modular supply, select and attach each cable in the PSU close-up first. Select a lead by dragging it directly from the tray, then press its connector home. Incorrect cables give feedback. Remove the slot covers, fit and wire the GPU, then refit the panels.
8. Use Refocus to restore the current view. Drag elsewhere to orbit and scroll or pinch to zoom. Guides on/off changes the overlay. Undo reverses one action. Restart retains the parts list. The final stage simulates a power-on self-test.

Saves record the last completed action. Where the browser can access the earlier version's storage, previous builds keep their selected parts and begin assembly again because the old steps cannot be mapped reliably to the new sequence.

## Source map

- dist/data.js defines the catalog, compatibility rules, power estimate and test configurations. Preserve the order of the catalog and presets when extending it because save files use their indices.
- dist/engine.js contains the procedural mesh tools, perspective camera, WebGL renderer and fallback CPU rasterizer.
- dist/model.js and dist/textures.js construct the case, circuit board, components, fasteners, fans, decals and cabling.
- dist/mechanics.js defines assembly order, hardware profiles, interaction points, view framing and timing.
- dist/motion.js applies hinge transforms, screw rotations and insertion travel. It evaluates projected gesture paths. dist/guides.js draws matching SVG guides.
- dist/studio.js manages orbit, zoom, part isolation, pointer capture, fan animation and camera transitions.
- dist/app.js, dist/index.html, dist/icons.js and dist/style.css implement controls, overlays, saved builds, audio and POST.
- dist/images contains component thumbnails rendered from the same geometry.

## Development

Node 24 can run the catalog and camera checks with no packages.

    node check.cjs

To regenerate the standalone app, run the following command. It writes RigLab.html to a sibling outputs directory. Keep the included WebP assets when distributing the modular version.

    node offline.cjs

Only thumbnail regeneration and the optional headless smoke test require @napi-rs/canvas. Install that package in your development environment to use these commands.

    node render.cjs
    node offline.cjs
    node check.cjs --app
    node check.cjs --app --liquid

The two smoke tests use a small DOM substitute and the actual software rendering path to exercise the bundled JavaScript. Browser layout and GPU behavior need separate browser checks.

## Fidelity and constraints

This is a guided simulation. The workbench evaluates cursor position, direction, angular travel and hold duration. Torque, pressure, paste volume and collision forces are approximated. Cable paths and component angles are constrained. Actions have a fixed order for each profile. A view through the tower cooler exposes hidden fasteners and headers. The board tray starts with six standoffs in place.

The geometry is original, dimension-guided artwork. Product names identify the modeled references. Visual styling, fasteners, cable paths, hidden internals and mounting details are simplified. The chassis includes a custom preinstalled RGB fan kit. CPU and memory speed labels are advertised figures. This simulation assumes appropriate firmware, memory profiles and mounting hardware. It uses the top radiator position only. The H5 option therefore accepts the 240 mm cooler. Power estimates combine a CPU reference wattage, GPU board power and an allowance for other components. The simulation checks the recommended minimum PSU rating separately. Prices are illustrative USD amounts. The app does not emulate firmware, software execution, frame rates, thermal performance, exact cable tolerances or electrical behavior. Its checks are scoped to this catalog.

## Catalog scope

The eight hardware categories follow the [PCPartPicker builder](https://pcpartpicker.com/list/) workflow. The curated catalog uses static entries and estimates. It does not synchronize PCPartPicker prices or inventory. Custom video cards use approximate board power and cooling designs. Thermal compatibility, memory overclocking and cable routing are not verified. Air coolers assume compatible mounting hardware. Optional peripherals and software are outside the assembly sequence.

Use the manuals for your exact real-world components. Socket and latch geometry, board revision, retention clips, cooler brackets, mounting sequence, panel layout, PSU ports and header positions may differ. The illustrated connectors are schematic and do not define electrical pinouts. Only use cables approved for the specific power supply.

## Assembly references

- [ASUS processor installation](https://www.asus.com/uk/support/faq/1047659/)
- [MSI MAG B650 Tomahawk WiFi manual](https://download-2.msi.com/archive/mnu_exe/mb/MAGB650TOMAHAWKWIFI.pdf)
- [Crucial M.2 drive installation](https://www.crucial.com/content/dam/crucial/ssd-products/t700/install-guide/crucial-t700-pcie-gen5-nvme-m2-ssd-install-guide.pdf)
- [Noctua NH-D15S installation manual](https://noctua.at/pub/media/blfa_files/manual/noctua_nh_d15s_manual_en_web_v2.pdf)
- [NZXT Kraken Elite manual](https://cdn-g.nzxt.com/dl/1682007785-cooling_kraken-elite_digital-manual_en_230221.pdf)

## Reference specifications

- [NVIDIA GeForce comparison](https://www.nvidia.com/en-gb/geforce/graphics-cards/compare/)
- [Fractal North clearance](https://support.fractal-design.com/support/solutions/articles/4000189454-north-gpu-compatibility)
- [Lian Li O11 Vision Compact](https://lian-li.com/product/o11-vision-compact/)
- [Corsair FRAME 4000D RS ARGB](https://www.corsair.com/ca/en/p/pc-cases/cc-9011296-ww/frame-4000d-rs-argb-modular-mid-tower-pc-case-cc-9011296-ww)
- [Gigabyte Radeon RX 9070 XT Gaming OC](https://www.gigabyte.com/au/Graphics-Card/GV-R9070XTGAMING-OC-16GD/sp)
- [MSI Z890 Tomahawk](https://www.msi.com/Motherboard/MAG-Z890-TOMAHAWK-WIFI/Specification)

- [H9 Flow 2023 clearances](https://support.nzxt.com/hc/en-us/articles/37840024628891-H9-2023-Series-Specs)
- [H5 Flow 2024 radiator support](https://support.nzxt.com/hc/en-us/articles/47060012674203-What-radiator-sizes-does-the-H5-Flow-2024-support)
- [H5 Flow GPU clearance](https://nzxt.com/en-intl/products/h5-flow)
- [MSI MAG B650 Tomahawk WiFi](https://www.msi.com/Motherboard/MAG-B650-TOMAHAWK-WIFI/Specification)
- [MSI MAG Z790 Tomahawk WiFi](https://www.msi.com/Motherboard/MAG-Z790-TOMAHAWK-WIFI/Specification)
- [MSI MAG Z790 Tomahawk WiFi DDR4](https://www.msi.com/Motherboard/MAG-Z790-TOMAHAWK-WIFI-DDR4/Specification)
- [AMD Ryzen 7 9800X3D](https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9800x3d.html)
- [AMD Ryzen 5 7600](https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600.html)
- [Intel Core i5-13600K](https://www.intel.com/content/www/us/en/products/sku/230493/intel-core-i513600k-processor-24m-cache-up-to-5-10-ghz/specifications.html)
- [NVIDIA GeForce comparison](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)
- [GeForce RTX 4070 family](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/)
- [GeForce RTX 4080 family](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4080-family/)
- [GeForce RTX 4090](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/)


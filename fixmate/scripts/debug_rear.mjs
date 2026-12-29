import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new'
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro&progress=0', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));

  // Click Rear button
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.toLowerCase().includes('rear')) {
      await btn.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1500));

  const result = await page.evaluate(() => {
    const studio = window.__studio;
    const cam = studio.camera;
    const THREE = window.THREE;
    // Check raycast from camera center to origin
    const ray = new THREE.Raycaster();
    ray.set(cam.position, new THREE.Vector3(0, 0, 0).sub(cam.position).normalize());
    const hits = ray.intersectObjects(studio.scene.children, true);
    
    // Find back-glass mesh
    let backGlass = null;
    studio.scene.traverse(o => {
      if (o.userData && o.userData.componentId === 'back-glass') backGlass = o;
    });

    return {
      camPos: cam.position,
      targetCamPos: studio.targetCameraPos,
      isTurntableActive: studio.isTurntableActive,
      backGlassPos: backGlass ? backGlass.position : null,
      backGlassWorldPos: backGlass ? backGlass.getWorldPosition(new THREE.Vector3()) : null,
      backGlassVisible: backGlass ? backGlass.visible : null,
      hits: hits.map(h => ({
        name: h.object.name,
        componentId: h.object.userData?.componentId,
        dist: h.distance,
        point: h.point
      }))
    };
  });

  console.log(JSON.stringify(result, null, 2));
  await browser.close();
})();

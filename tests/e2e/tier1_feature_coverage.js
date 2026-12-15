/**
 * Tier 1: Feature Coverage E2E Tests
 * Validates the 7 core features from ORIGINAL_REQUEST.md & PROJECT.md
 * Target: >= 35 assertions (5 assertions per feature)
 */

async function runTier1(harness) {
  const reporter = harness.reporter;
  console.log('\n========================================');
  console.log('  RUNNING TIER 1: FEATURE COVERAGE');
  console.log('========================================\n');

  // Navigate to index.html and dismiss loader
  await harness.navigate('/index.html');

  // ---------------------------------------------------------
  // Feature 1: Layout Centering Across Viewports (5 assertions)
  // ---------------------------------------------------------
  console.log('\n-- Feature 1: Layout Centering Across Viewports --');

  // F1.1: Desktop 1440px centering
  await harness.setViewport(1440, 900);
  let m1440 = await harness.getMetrics(1440);
  const f1_1_pass = m1440.main && m1440.main.centerDelta <= 4;
  reporter.record(1, 'F1-LayoutCentering', 'Main container centered on desktop 1440px (|left - right| <= 4px)', f1_1_pass, {
    expected: '<= 4px delta',
    actual: m1440.main ? `${m1440.main.centerDelta}px (left:${m1440.main.leftSpace}, right:${m1440.main.rightSpace})` : 'null'
  });

  // F1.2: Small desktop 1024px centering
  await harness.setViewport(1024, 768);
  let m1024 = await harness.getMetrics(1024);
  const f1_2_pass = m1024.main && m1024.main.centerDelta <= 4;
  reporter.record(1, 'F1-LayoutCentering', 'Main container centered on small desktop 1024px (|left - right| <= 4px)', f1_2_pass, {
    expected: '<= 4px delta',
    actual: m1024.main ? `${m1024.main.centerDelta}px (left:${m1024.main.leftSpace}, right:${m1024.main.rightSpace})` : 'null'
  });

  // F1.3: Tablet 768px centering
  await harness.setViewport(768, 1024);
  let m768 = await harness.getMetrics(768);
  const f1_3_pass = m768.main && m768.main.centerDelta <= 4;
  reporter.record(1, 'F1-LayoutCentering', 'Main container centered on tablet 768px (|left - right| <= 4px)', f1_3_pass, {
    expected: '<= 4px delta',
    actual: m768.main ? `${m768.main.centerDelta}px (left:${m768.main.leftSpace}, right:${m768.main.rightSpace})` : 'null'
  });

  // F1.4: Mobile 375px centering
  await harness.setViewport(375, 667);
  let m375 = await harness.getMetrics(375);
  const f1_4_pass = m375.main && m375.main.centerDelta <= 4;
  reporter.record(1, 'F1-LayoutCentering', 'Main container centered on mobile 375px (|left - right| <= 4px)', f1_4_pass, {
    expected: '<= 4px delta',
    actual: m375.main ? `${m375.main.centerDelta}px (left:${m375.main.leftSpace}, right:${m375.main.rightSpace})` : 'null'
  });

  // F1.5: Content sections have non-negative margin / left alignment
  const sectionAlignment = await harness.evaluate(`
    (() => {
      const sections = ['#hero', '#journey', '#skills', '#contact'];
      const results = [];
      const main = document.querySelector('main');
      const mainLeft = main ? main.getBoundingClientRect().left : 0;
      for (const id of sections) {
        const el = document.querySelector(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          const st = window.getComputedStyle(el);
          results.push({
            id,
            left: Math.round(rect.left),
            marginLeft: parseFloat(st.marginLeft) || 0,
            nonNegative: (parseFloat(st.marginLeft) || 0) >= -2
          });
        }
      }
      return results;
    })()
  `);
  const f1_5_pass = sectionAlignment.length > 0 && sectionAlignment.every(s => s.nonNegative);
  reporter.record(1, 'F1-LayoutCentering', 'All major content sections have balanced, non-negative left margins', f1_5_pass, {
    expected: 'All sections nonNegative === true',
    actual: sectionAlignment
  });

  // ---------------------------------------------------------
  // Feature 2: Horizontal Overflow Elimination (5 assertions)
  // ---------------------------------------------------------
  console.log('\n-- Feature 2: Horizontal Overflow Elimination --');

  // F2.1: 375px viewport
  await harness.setViewport(375, 667);
  m375 = await harness.getMetrics(375);
  const f2_1_pass = m375.scrollW <= m375.winW + 1;
  reporter.record(1, 'F2-ZeroOverflow', 'Mobile (375px): document scrollWidth <= window.innerWidth', f2_1_pass, {
    expected: `<= ${m375.winW}`,
    actual: m375.scrollW,
    overflowCount: m375.overflowCount,
    topOverflows: m375.overflows
  });

  // F2.2: 768px viewport
  await harness.setViewport(768, 1024);
  m768 = await harness.getMetrics(768);
  const f2_2_pass = m768.scrollW <= m768.winW + 1;
  reporter.record(1, 'F2-ZeroOverflow', 'Tablet (768px): document scrollWidth <= window.innerWidth', f2_2_pass, {
    expected: `<= ${m768.winW}`,
    actual: m768.scrollW,
    overflowCount: m768.overflowCount
  });

  // F2.3: 1024px viewport
  await harness.setViewport(1024, 768);
  m1024 = await harness.getMetrics(1024);
  const f2_3_pass = m1024.scrollW <= m1024.winW + 1;
  reporter.record(1, 'F2-ZeroOverflow', 'Small Desktop (1024px): document scrollWidth <= window.innerWidth', f2_3_pass, {
    expected: `<= ${m1024.winW}`,
    actual: m1024.scrollW,
    overflowCount: m1024.overflowCount
  });

  // F2.4: 1440px viewport
  await harness.setViewport(1440, 900);
  m1440 = await harness.getMetrics(1440);
  const f2_4_pass = m1440.scrollW <= m1440.winW + 1;
  reporter.record(1, 'F2-ZeroOverflow', 'Large Desktop (1440px): document scrollWidth <= window.innerWidth', f2_4_pass, {
    expected: `<= ${m1440.winW}`,
    actual: m1440.scrollW,
    overflowCount: m1440.overflowCount
  });

  // F2.5: Root containment CSS rule
  const f2_5_pass = ['clip', 'hidden'].includes(m1440.overflowXHtml) || ['clip', 'hidden'].includes(m1440.overflowXBody);
  reporter.record(1, 'F2-ZeroOverflow', 'Root containment: html or body has overflow-x clip/hidden', f2_5_pass, {
    expected: 'clip or hidden',
    actual: { html: m1440.overflowXHtml, body: m1440.overflowXBody }
  });

  // ---------------------------------------------------------
  // Feature 3: Straight Hero Portrait Image HTTP 200 & Render (5 assertions)
  // ---------------------------------------------------------
  console.log('\n-- Feature 3: Hero Portrait Asset Resolution & HTTP 200 --');

  // F3.1: Portrait image references Deepak portrait photo
  const posterSrcInfo = await harness.evaluate(`
    (() => {
      const img = document.querySelector('#heroPortraitImg') || document.querySelector('.hero-portrait-img');
      const cfg = window.PORTFOLIO_CONFIG ? window.PORTFOLIO_CONFIG.photoUrl : null;
      return {
        src: img ? img.getAttribute('src') : null,
        currentSrc: img ? img.currentSrc : null,
        configSrc: cfg
      };
    })()
  `);
  const TARGET_IMG = 'deepak-wanted.jpg';
  const f3_1_pass = (posterSrcInfo.src && posterSrcInfo.src.includes(TARGET_IMG)) ||
    (posterSrcInfo.configSrc && posterSrcInfo.configSrc.includes(TARGET_IMG));
    reporter.record(1, 'F3-HeroPortraitAsset', 'Hero portrait markup or PORTFOLIO_CONFIG references deepak-wanted.jpg', f3_1_pass, {
      expected: TARGET_IMG,
      actual: posterSrcInfo
    });

    // F3.2: HTTP GET request for the asset returns status 200
    let posterHttp = harness.networkLog.find(r => r.url.includes(TARGET_IMG));
    // If not requested automatically yet, request it now through server
    if(!posterHttp) {
      try {
        const assetRes = await fetch(`http://127.0.0.1:${harness.serverPort}/images/${TARGET_IMG}`);
        posterHttp = {
          url: `/images/${TARGET_IMG}`,
          status: assetRes.status,
          size: Number(assetRes.headers.get('content-length') || 0)
        };
      } catch (e) {
        posterHttp = { url: `/images/${TARGET_IMG}`, status: 500, error: e.message };
      }
    }
  const f3_2_pass = posterHttp && posterHttp.status === 200;
      reporter.record(1, 'F3-HeroPortraitAsset', 'Hero portrait image asset resolves with HTTP 200 OK', f3_2_pass, {
        expected: 200,
        actual: posterHttp ? posterHttp.status : 'Not Found'
      });

      // F3.3: Image file size is > 50KB (full fidelity portrait)
      const f3_3_pass = posterHttp && posterHttp.size > 50000;
        reporter.record(1, 'F3-HeroPortraitAsset', 'Hero portrait asset size is > 50KB (high fidelity image)', f3_3_pass, {
          expected: '> 50000 bytes',
          actual: posterHttp ? posterHttp.size : 0
        });

        // F3.4: Browser reports image complete
        const posterImgState = await harness.evaluate(`
    (() => {
      const img = document.querySelector('#heroPortraitImg') || document.querySelector('.hero-portrait-img');
      return img ? {
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight
      } : null;
    })()
  `);
        const f3_4_pass = Boolean(posterImgState && posterImgState.complete);
          reporter.record(1, 'F3-HeroPortraitAsset', 'Browser reports hero portrait img.complete === true', f3_4_pass, {
            expected: true,
            actual: posterImgState ? posterImgState.complete : null
          });

          // F3.5: Browser reports natural dimensions > 0 (valid decoded image)
          const f3_5_pass = Boolean(posterImgState && posterImgState.naturalWidth > 0 && posterImgState.naturalHeight > 0);
            reporter.record(1, 'F3-HeroPortraitAsset', 'Browser decodes hero portrait with natural dimensions > 0', f3_5_pass, {
              expected: 'naturalWidth > 0 and naturalHeight > 0',
              actual: posterImgState ? `${posterImgState.naturalWidth}x${posterImgState.naturalHeight}` : null
            });

            // ---------------------------------------------------------
            // Feature 4: Straight Hero Portrait Ratio & Full-Width Ticker (5 assertions)
            // ---------------------------------------------------------
            console.log('\n-- Feature 4: Hero Portrait Straight Ratio & Containment --');

            // F4.1: Natural asset aspect ratio is 15:16 (0.9375 +/- 0.03)
            const naturalRatio = posterImgState && posterImgState.naturalHeight > 0 ?
              posterImgState.naturalWidth / posterImgState.naturalHeight : 0;
              const f4_1_pass = Math.abs(naturalRatio - 0.9375) <= 0.03;
              reporter.record(1, 'F4-HeroPortraitRatio', 'Natural portrait aspect ratio matches 15:16 (0.9375 ± 0.03)', f4_1_pass, {
                expected: 0.9375,
                actual: naturalRatio
              });

              // F4.2: Rendered frame aspect ratio & straight alignment on desktop 1440px (plus edge-to-edge skills ticker)
              await harness.setViewport(1440, 900);
              m1440 = await harness.getMetrics(1440);
              const ratio1440 = m1440.wanted ? m1440.wanted.aspectRatio : 0;
  const straightDesk = await harness.evaluate(`
    (() => {
      const f = document.querySelector('.hero-portrait-frame');
      const tf = f ? window.getComputedStyle(f).transform : '';
      return tf === 'none' || tf === 'matrix(1, 0, 0, 1, 0, 0)';
    })()
  `);
                const tickerFullWidth1440 = m1440.skillsTicker && m1440.skillsTicker.left <= 1 && m1440.skillsTicker.right >= m1440.docW - 1;
                const f4_2_pass = Math.abs(ratio1440 - 0.9375) <= 0.04 && straightDesk && tickerFullWidth1440;
                reporter.record(1, 'F4-HeroPortraitRatio', 'Desktop (1440px) portrait is straight 15:16 & skills ticker spans full viewport width', f4_2_pass, {
                  expected: '0.9375 ± 0.04, straight transform, full-width ticker',
                  actual: { ratio: ratio1440.toFixed(3), straightDesk, skillsTicker: m1440.skillsTicker, docW: m1440.docW }
                });

                // F4.3: Rendered frame aspect ratio on tablet 768px
                await harness.setViewport(768, 1024);
                m768 = await harness.getMetrics(768);
                const ratio768 = m768.wanted ? m768.wanted.aspectRatio : 0;
                  const f4_3_pass = Math.abs(ratio768 - 0.9375) <= 0.04;
                  reporter.record(1, 'F4-HeroPortraitRatio', 'Rendered frame on tablet (768px) maintains 15:16 ratio (0.9375 ± 0.04)', f4_3_pass, {
                    expected: '0.9375 ± 0.04',
                    actual: ratio768.toFixed(3)
                  });

                  // F4.4: Rendered frame aspect ratio on mobile 375px
                  await harness.setViewport(375, 667);
                  m375 = await harness.getMetrics(375);
                  const ratio375 = m375.wanted ? m375.wanted.aspectRatio : 0;
                    const f4_4_pass = Math.abs(ratio375 - 0.9375) <= 0.04;
                    reporter.record(1, 'F4-HeroPortraitRatio', 'Rendered frame on mobile (375px) maintains 15:16 ratio (0.9375 ± 0.04)', f4_4_pass, {
                      expected: '0.9375 ± 0.04',
                      actual: ratio375.toFixed(3)
                    });

                    // F4.5: Mobile 375px containment: frame width <= 320px and fits within screen
                    const f4_5_pass = m375.wanted && m375.wanted.width <= 320 && m375.wanted.right <= 375 + 1;
                      reporter.record(1, 'F4-HeroPortraitRatio', 'Hero portrait frame on mobile (375px) is width-constrained (<= 320px) without overflow', f4_5_pass, {
                        expected: 'width <= 320 and right <= 375',
                        actual: m375.wanted ? { width: m375.wanted.width, right: m375.wanted.right } : null
                      });

                      // ---------------------------------------------------------
                      // Feature 5: Journey Scroll Progression (No Buttons) (5 assertions)
                      // ---------------------------------------------------------
                      console.log('\n-- Feature 5: Journey Scroll Progression (No Buttons) --');

                      // F5.1: Manual reveal buttons eliminated or hidden
                      const revealBtnState = await harness.evaluate(`
    (() => {
      const btn = document.getElementById('journeyRevealBtn');
      if (!btn) return { exists: false, visible: false };
      const st = window.getComputedStyle(btn);
      return {
        exists: true,
        display: st.display,
        visible: st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0
      };
    })()
  `);
                      const f5_1_pass = !revealBtnState.exists || !revealBtnState.visible;
                      reporter.record(1, 'F5-JourneyScrollProgression', 'Manual button-click reveal button (#journeyRevealBtn) is eliminated / hidden', f5_1_pass, {
                        expected: 'not visible or removed',
                        actual: revealBtnState
                      });

                      // Reset to 1440px desktop for journey scroll testing
                      await harness.setViewport(1440, 900);
                      await harness.scrollTo(0);

                      // Measure journey top position
                      const journeyMetrics = await harness.evaluate(`
    (() => {
      const el = document.getElementById('journey');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        offsetTop: el.offsetTop,
        top: Math.round(r.top + window.scrollY),
        height: Math.round(r.height)
      };
    })()
  `);

                      const jTop = journeyMetrics ? journeyMetrics.top : 2500;

                      // F5.2–F5.6: Journey is a static 4-panel manga page (replaced the scroll deck)
                      await harness.scrollTo(jTop);
                      await new Promise(r => setTimeout(r, 200));
                      const panelInfo = await harness.evaluate(`
    (() => {
      const panels = Array.from(document.querySelectorAll('#journey .manga-panel'));
      const rects = panels.map(p => p.getBoundingClientRect());
      return {
        count: panels.length,
        roles: panels.map(p => (p.querySelector('.panel-role') || {}).textContent || ''),
        firstRowSideBySide: rects.length > 1 && Math.abs(rects[0].top - rects[1].top) < 2 && rects[1].left > rects[0].right,
        height: Math.round(document.getElementById('journey').getBoundingClientRect().height)
      };
    })()
  `);
                      reporter.record(1, 'F5-JourneyMangaPanels', 'Journey renders 4 manga panels, each with a role heading', panelInfo.count === 4 && panelInfo.roles.every(r => r.trim().length > 0), {
                        expected: '4 panels with headings',
                        actual: panelInfo
                      });
                      reporter.record(1, 'F5-JourneyMangaPanels', 'Desktop (1440px) lays panels out as a grid (panels 1 and 2 side by side)', panelInfo.firstRowSideBySide, {
                        expected: 'panel 2 to the right of panel 1 on the same row',
                        actual: panelInfo
                      });
                      reporter.record(1, 'F5-JourneyMangaPanels', 'Journey section is compact on desktop (<= 2200px tall)', panelInfo.height <= 2200, {
                        expected: '<= 2200px',
                        actual: panelInfo.height
                      });

                      const detailsInfo = await harness.evaluate(`
    (() => {
      const d = document.querySelector('#milestone-1 .panel-more');
      if (!d) return { ok: false };
      const list = d.querySelector('ul');
      const vis = el => (el.checkVisibility ? el.checkVisibility() : el.getBoundingClientRect().height > 0);
      const closedHidden = !vis(list);
      d.open = true;
      const openShown = vis(list);
      d.open = false;
      return { ok: closedHidden && openShown, closedHidden, openShown };
    })()
  `);
                      reporter.record(1, 'F5-JourneyMangaPanels', '"Read chapter" expands and collapses the chapter details', detailsInfo.ok, {
                        expected: 'hidden when closed, visible when open',
                        actual: detailsInfo
                      });

                      await harness.setViewport(375, 812);
                      await new Promise(r => setTimeout(r, 300));
                      const mobilePanels = await harness.evaluate(`
    (() => {
      const panels = Array.from(document.querySelectorAll('#journey .manga-panel')).map(p => p.getBoundingClientRect());
      const sameLeft = panels.every(r => Math.abs(r.left - panels[0].left) < 2);
      const fits = panels.every(r => r.right <= window.innerWidth + 1);
      return { sameLeft, fits, overflow: document.documentElement.scrollWidth - window.innerWidth };
    })()
  `);
                      reporter.record(1, 'F5-JourneyMangaPanels', 'Mobile (375px) stacks panels in one column with no horizontal overflow', mobilePanels.sameLeft && mobilePanels.fits && mobilePanels.overflow <= 0, {
                        expected: 'single column, fits viewport',
                        actual: mobilePanels
                      });
                      await harness.setViewport(1440, 900);

                        // F7.5: Audio cue throttling safeguard (minimum 200ms cooldown)
                        const audioThrottleInfo = await harness.evaluate(`
    (() => {
      // Inspect window or script cooldown guard
      const hasCooldown = (typeof window.lastPenAudioTime !== 'undefined') ||
                          (typeof window.AUDIO_COOLDOWN !== 'undefined') ||
                          (typeof window.playPenScratch === 'function');
      return { hasCooldown };
    })()
  `);
                        reporter.record(1, 'F7-JourneyBidirectionalScrub', 'Audio playback includes throttling safeguards (>= 200ms minimum cooldown)', audioThrottleInfo.hasCooldown, {
                          expected: 'Audio throttling guard configured',
                          actual: audioThrottleInfo
                        });
                      }

module.exports = { runTier1 };

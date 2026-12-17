/* CS Lab — router, renderers and interactions. */
(function () {
  'use strict';

  var COURSE = window.COURSE || { modules: [] };
  var QUIZZES = window.QUIZZES || [];
  var CHEATSHEETS = window.CHEATSHEETS || [];
  var CHALLENGES = window.CHALLENGES || [];

  var app = document.getElementById('app');
  var STORE = 'jsdsa:progress:v1';
  var TIERS = ['Beginner', 'Intermediate', 'Advanced'];
  var TRACKS = [
    {
      id: 'javascript',
      name: 'JavaScript',
      label: 'JavaScript',
      tone: 'js',
      blurb: 'The language itself: types, scope, objects, async and the browser.',
      topics: ['Types, scope and control flow', 'Objects, prototypes and built-ins', 'Async, the DOM and modules']
    },
    {
      id: 'dsa',
      name: 'DSA',
      label: 'Data Structures & Algorithms',
      tone: 'dsa',
      blurb: 'Complexity and the structures that show up in every interview.',
      topics: ['Big-O and array patterns', 'Trees, heaps and graphs', 'Recursion and dynamic programming']
    },
    {
      id: 'system-design',
      name: 'System Design',
      label: 'System Design',
      tone: 'sd',
      blurb: 'How a request survives scale, failure and slow data stores.',
      topics: ['Request lifecycle and scaling', 'Caching, queues and storage', 'Designing whole systems']
    },
    {
      id: 'networks',
      name: 'Computer Networks',
      label: 'Computer Networks',
      tone: 'net',
      blurb: 'What actually happens between a click and a response.',
      topics: ['Packets, IP and subnets', 'TCP, UDP and QUIC', 'DNS, HTTP, TLS and cloud']
    }
  ];

  function trackFor(module) {
    var name = module.track || 'DSA';
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].name === name) return TRACKS[i];
    }
    return TRACKS[1];
  }

  function modulesFor(track) {
    return COURSE.modules.filter(function (module) {
      return trackFor(module).id === track.id;
    });
  }
  var codeStore = [];
  var lessonEntries = [];
  var lessonById = new Map();

  COURSE.modules.sort(function (a, b) {
    var ai = TRACKS.indexOf(trackFor(a));
    var bi = TRACKS.indexOf(trackFor(b));
    if (ai !== bi) return ai - bi;
    return a.num.localeCompare(b.num);
  });

  COURSE.modules.forEach(function (module) {
    module.lessons.forEach(function (lesson, lessonIndex) {
      var entry = {
        module: module,
        lesson: lesson,
        moduleIndex: COURSE.modules.indexOf(module),
        lessonIndex: lessonIndex,
        globalIndex: lessonEntries.length
      };
      lessonEntries.push(entry);
      lessonById.set(lesson.id, entry);
    });
  });

  var totalLessons = lessonEntries.length;
  var totalMinutes = lessonEntries.reduce(function (sum, entry) {
    return sum + (entry.lesson.minutes || 0);
  }, 0);

  var lessonCountEl = document.getElementById('lessonCount');
  if (lessonCountEl) lessonCountEl.textContent = String(totalLessons);

  /* ---------------- progress ---------------- */

  var progress = loadProgress();

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return { done: {}, last: null };
      var parsed = JSON.parse(raw);
      return { done: parsed.done || {}, last: parsed.last || null };
    } catch (error) {
      return { done: {}, last: null };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORE, JSON.stringify(progress));
    } catch (error) {}
  }

  function isDone(id) {
    return Boolean(progress.done[id]);
  }

  function markDone(id) {
    progress.done[id] = Date.now();
    saveProgress();
  }

  function doneCount() {
    return lessonEntries.filter(function (entry) {
      return isDone(entry.lesson.id);
    }).length;
  }

  /* ---------------- helpers ---------------- */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeCode(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function stateClass(state) {
    return state ? 'is-' + state : '';
  }

  function renderProse(text) {
    if (!text) return '';
    return text
      .split(/\n{2,}/)
      .map(function (block) {
        var trimmed = block.trim();
        if (!trimmed) return '';
        if (trimmed.indexOf('- ') === 0) {
          var items = trimmed.split('\n').map(function (line) {
            return '<li>' + line.replace(/^-\s*/, '') + '</li>';
          }).join('');
          return '<ul>' + items + '</ul>';
        }
        return '<p>' + trimmed.replace(/\n/g, ' ') + '</p>';
      })
      .join('');
  }

  function callout(data) {
    var kind = data.kind === 'gotcha' || data.kind === 'tip' ? data.kind : '';
    return '<div class="callout ' + kind + '">' +
      '<span class="callout-label">' + escapeHtml(data.label || 'Notice') + '</span>' +
      '<p>' + data.text + '</p></div>';
  }

  var TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(const|let|var|function|return|if|else|for|while|of|in|new|class|extends|this|super|try|catch|finally|throw|typeof|instanceof|do|switch|case|break|continue|yield|null|undefined|true|false|async|await|static|delete|void)\b|\b(\d[\d_]*(?:\.\d+)?)\b/g;

  function highlight(code) {
    var text = escapeCode(code);
    var out = '';
    var last = 0;
    var match;
    TOKEN_RE.lastIndex = 0;

    while ((match = TOKEN_RE.exec(text)) !== null) {
      out += text.slice(last, match.index);
      if (match[1]) out += '<span class="tok-com">' + match[1] + '</span>';
      else if (match[2]) out += '<span class="tok-str">' + match[2] + '</span>';
      else if (match[3]) out += '<span class="tok-kw">' + match[3] + '</span>';
      else out += '<span class="tok-num">' + match[4] + '</span>';
      last = match.index + match[0].length;
    }
    out += text.slice(last);
    return out;
  }

  function codeCard(code) {
    if (!code) return '';
    var text = typeof code === 'string' ? code : code.text;
    var language = typeof code === 'string' ? 'javascript' : code.lang || 'javascript';
    codeStore.push(text);
    var index = codeStore.length - 1;

    return '<div class="code-card">' +
      '<div class="code-head"><span class="code-lang">' + escapeHtml(language) + '</span>' +
      '<button class="copy-btn" type="button" data-code="' + index + '">Copy</button></div>' +
      '<pre><code>' + highlight(text) + '</code></pre></div>';
  }

  /* ---------------- diagrams ---------------- */

  function graphSvg(viz) {
    var width = viz.width || 420;
    var height = viz.height || 200;
    var nodes = viz.nodes || [];
    var byId = {};
    nodes.forEach(function (node) {
      byId[node.id] = node;
    });

    var edges = (viz.edges || []).map(function (edge) {
      var from = byId[edge[0]];
      var to = byId[edge[1]];
      if (!from || !to) return '';
      return '<line class="graph-edge" x1="' + from.x + '" y1="' + from.y + '" x2="' + to.x + '" y2="' + to.y + '" />';
    }).join('');

    var nodeMarkup = nodes.map(function (node) {
      var label = String(node.label);
      var boxWidth = Math.max(36, label.length * 7.4 + 16);
      return '<g class="graph-node ' + stateClass(node.state) + '">' +
        '<rect x="' + (node.x - boxWidth / 2) + '" y="' + (node.y - 15) + '" width="' + boxWidth + '" height="30" rx="9" />' +
        '<text x="' + node.x + '" y="' + node.y + '">' + escapeHtml(label) + '</text></g>';
    }).join('');

    return '<svg class="graph-viz" viewBox="0 0 ' + width + ' ' + height + '" role="img">' + edges + nodeMarkup + '</svg>';
  }

  function renderViz(viz) {
    if (!viz) return '';
    var stage = '';
    var stageClass = 'viz-stage';

    if (viz.type === 'cells') {
      stage = viz.items.map(function (item) {
        return '<div class="cell-wrap">' +
          '<div class="cell ' + stateClass(item.state) + '">' + escapeHtml(item.value) + '</div>' +
          '<span class="cell-label">' + escapeHtml(item.label || '') + '</span></div>';
      }).join('');
    } else if (viz.type === 'bars') {
      var max = Math.max.apply(null, viz.items.map(function (item) { return item.value; }).concat([1]));
      stage = viz.items.map(function (item) {
        var height = Math.max(10, Math.round((item.value / max) * 96));
        return '<div class="bar-wrap">' +
          '<span class="bar-val">' + escapeHtml(item.value) + '</span>' +
          '<div class="bar ' + stateClass(item.state) + '" style="height:' + height + 'px"></div>' +
          '<span class="cell-label">' + escapeHtml(item.label) + '</span></div>';
      }).join('');
    } else if (viz.type === 'stack') {
      stageClass += ' stack-stage';
      stage = viz.items.slice().reverse().map(function (item) {
        return '<div class="stack-item ' + stateClass(item.state) + '">' + escapeHtml(item.value) + '</div>';
      }).join('') + '<div class="stack-base">base</div>';
    } else if (viz.type === 'grid') {
      var cols = viz.rows[0] ? viz.rows[0].length : 1;
      stage = '<div class="grid-viz" style="grid-template-columns:repeat(' + cols + ',minmax(38px,auto))">' +
        viz.rows.map(function (row) {
          return row.map(function (cell) {
            var value = cell && typeof cell === 'object' ? cell.value : cell;
            var state = cell && typeof cell === 'object' ? cell.state : null;
            return '<div class="grid-cell ' + stateClass(state) + '">' + escapeHtml(value) + '</div>';
          }).join('');
        }).join('') + '</div>';
    } else if (viz.type === 'graph') {
      stage = graphSvg(viz);
    } else if (viz.type === 'table') {
      stage = '<div class="table-scroll" style="width:100%"><table class="data"><thead><tr>' +
        viz.head.map(function (heading) { return '<th>' + escapeHtml(heading) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        viz.rows.map(function (row) {
          return '<tr>' + row.map(function (cell) { return '<td>' + escapeHtml(cell) + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '</tbody></table></div>';
    } else if (viz.type === 'flow') {
      stageClass += ' flow-stage';
      stage = viz.nodes.map(function (node) {
        return '<div class="flow-node ' + (node.kind || 'step') + '">' + escapeHtml(node.label) + '</div>';
      }).join('<div class="flow-arrow" aria-hidden="true">↓</div>');
    }

    return '<div class="viz"><p class="viz-label">Diagram</p><div class="' + stageClass + '">' + stage + '</div>' +
      (viz.caption ? '<p class="viz-caption">' + escapeHtml(viz.caption) + '</p>' : '') + '</div>';
  }

  /* ---------------- shared chrome ---------------- */

  function crumbs(items) {
    return '<nav class="crumbs">' + items.map(function (item, index) {
      var sep = index ? '<span class="sep">/</span>' : '';
      var label = item.href
        ? '<a href="' + item.href + '">' + escapeHtml(item.label) + '</a>'
        : '<span>' + escapeHtml(item.label) + '</span>';
      return sep + label;
    }).join('') + '</nav>';
  }

  function sidebar(activeId) {
    var html = '<aside class="sidebar" id="sidebar">';

    TRACKS.forEach(function (track) {
      var modules = modulesFor(track);
      if (!modules.length) return;

      html += '<div class="side-group"><p class="side-label"><span>' + escapeHtml(track.name) + '</span><span>' + modules.length + '</span></p>';

      modules.forEach(function (module) {
        var expanded = module.lessons.some(function (lesson) { return lesson.id === activeId; });

        html += '<div class="side-mod">' +
          '<a class="side-mod-link' + (expanded ? ' is-open' : '') + '" href="#/learn/' + module.lessons[0].id + '">' +
          '<span class="side-num">' + module.num + '</span>' + escapeHtml(module.title) + '</a>';

        if (expanded) {
          html += '<div class="side-lessons">' +
            module.lessons.map(function (lesson) {
              var cls = 'side-link' + (lesson.id === activeId ? ' is-active' : '') + (isDone(lesson.id) ? ' is-done' : '');
              return '<a class="' + cls + '" href="#/learn/' + lesson.id + '">' +
                '<span class="side-dot"></span><span>' + escapeHtml(lesson.title) + '</span></a>';
            }).join('') +
            '</div>';
        }

        html += '</div>';
      });

      html += '</div>';
    });

    return html + '</aside>';
  }

  /* ---------------- home ---------------- */

  function moduleCard(module, tier) {
    var doneInModule = module.lessons.filter(function (lesson) { return isDone(lesson.id); }).length;
    var pct = Math.round((doneInModule / module.lessons.length) * 100);
    var minutes = module.lessons.reduce(function (sum, lesson) { return sum + (lesson.minutes || 0); }, 0);

    return '<a class="module-card" href="#/learn/' + module.lessons[0].id + '">' +
      '<div class="module-card-top"><span class="module-num">' + module.num + '</span>' +
      '<span class="tier-chip ' + tier.toLowerCase() + '">' + tier + '</span></div>' +
      '<h4>' + escapeHtml(module.title) + '</h4>' +
      '<p>' + escapeHtml(module.blurb) + '</p>' +
      '<div class="module-card-foot"><span>' + module.lessons.length + ' lesson' + (module.lessons.length === 1 ? '' : 's') + ' · ' + minutes + ' min</span><span>' + pct + '%</span></div>' +
      '<div class="progress-bar"><span style="width:' + pct + '%"></span></div></a>';
  }

  function subjectCard(track, index) {
    var modules = modulesFor(track);
    var lessons = modules.reduce(function (sum, module) { return sum + module.lessons.length; }, 0);
    var done = modules.reduce(function (sum, module) {
      return sum + module.lessons.filter(function (lesson) { return isDone(lesson.id); }).length;
    }, 0);
    var pct = lessons ? Math.round((done / lessons) * 100) : 0;

    return '<article class="subject-card" data-tone="' + track.tone + '">' +
      '<div class="subject-top"><span class="subject-index">0' + (index + 1) + '</span>' +
      '<span class="subject-kicker">' + modules.length + ' modules · ' + lessons + ' lessons</span></div>' +
      '<h3>' + escapeHtml(track.label) + '</h3>' +
      '<p class="subject-blurb">' + escapeHtml(track.blurb) + '</p>' +
      '<ul class="subject-topics">' + track.topics.map(function (topic) {
        return '<li>' + escapeHtml(topic) + '</li>';
      }).join('') + '</ul>' +
      '<div class="subject-foot"><span>' + done + ' / ' + lessons + ' done</span><span>' + pct + '%</span></div>' +
      '<div class="progress-bar"><span style="width:' + pct + '%"></span></div>' +
      '<div class="subject-actions">' +
      '<a class="subject-start" href="#/learn?track=' + track.id + '">Start learning <span aria-hidden="true">→</span></a>' +
      '<a class="subject-practice" href="#/practice">Practice</a></div>' +
      '</article>';
  }

  function renderHome() {
    var done = doneCount();
    var first = lessonEntries[0];
    var resume = progress.last && lessonById.get(progress.last) ? lessonById.get(progress.last) : null;
    var startHref = resume ? '#/learn/' + resume.lesson.id : first ? '#/learn/' + first.lesson.id : '#/learn';
    var startLabel = resume ? 'Continue learning' : 'Start learning';
    var questionCount = QUIZZES.reduce(function (sum, quiz) { return sum + quiz.questions.length; }, 0);

    var html = '<div class="layout-full">';

    html += '<section class="hero"><div class="hero-copy">' +
      '<span class="eyebrow">4 subjects · ' + totalLessons + ' lessons · beginner to advanced</span>' +
      '<h1>Learn the whole stack, <em>one diagram at a time</em>.</h1>' +
      '<p class="hero-lead">JavaScript, DSA, system design and computer networks — short visual steps, real code, and the trade-offs spelled out. Read a little, practise a little, repeat.</p>' +
      '<div class="hero-topics">' + TRACKS.map(function (track) {
        return '<a href="#/learn?track=' + track.id + '" data-tone="' + track.tone + '">' +
          '<span class="track-dot" aria-hidden="true"></span>' + escapeHtml(track.label) + '</a>';
      }).join('') + '</div>' +
      '<div class="hero-actions">' +
      '<a class="btn btn-primary btn-lg" href="' + startHref + '">' + escapeHtml(startLabel) + ' →</a>' +
      '<a class="btn btn-lg" href="#/practice">Practice a quiz</a>' +
      '<a class="btn btn-ghost btn-lg" href="#/learn">Browse all ' + totalLessons + ' lessons</a>' +
      '</div>' +
      '<div class="hero-facts">' +
      '<span><strong>' + totalLessons + '</strong> lessons</span>' +
      '<span><strong>' + COURSE.modules.length + '</strong> modules</span>' +
      '<span><strong>' + TRACKS.length + '</strong> subjects</span>' +
      '<span><strong>' + questionCount + '</strong> quiz questions</span>' +
      '<span><strong>' + Math.round(totalMinutes / 60) + 'h</strong> of reading</span>' +
      '</div></div></section>';

    html += '<section class="section-head home-section"><div><h2>Choose a subject</h2>' +
      '<p>Four tracks, each beginner to advanced. Every lesson has a diagram, code where it matters, and a key-facts panel.</p></div></section>' +
      '<div class="subject-grid">' + TRACKS.map(subjectCard).join('') + '</div>';

    html += '<section class="loop-band"><div class="section-head home-section"><div><h2>The learning loop</h2>' +
      '<p>Read a little, answer something, then build. That is the whole method.</p></div></div>' +
      '<div class="loop-grid">' +
      '<a class="loop-card" href="#/learn"><span class="loop-num">01</span><h3>Learn</h3>' +
      '<p>' + totalLessons + ' short lessons. Step through the diagram, then check the key facts.</p>' +
      '<span class="loop-link">Open the lessons →</span></a>' +
      '<a class="loop-card" href="#/practice"><span class="loop-num">02</span><h3>Practise</h3>' +
      '<p>' + questionCount + ' questions with explanations. Answer first, then read why.</p>' +
      '<span class="loop-link">Take a quiz →</span></a>' +
      '<a class="loop-card" href="#/challenges"><span class="loop-num">03</span><h3>Build</h3>' +
      '<p>' + CHALLENGES.length + ' challenges with hints and full solutions to compare.</p>' +
      '<span class="loop-link">Try a challenge →</span></a>' +
      '</div></section>';

    TRACKS.forEach(function (track) {
      var modules = modulesFor(track);
      if (!modules.length) return;

      html += '<section class="tier-block track-section" data-tone="' + track.tone + '"><div class="track-head"><div>' +
        '<h2><span class="track-dot" aria-hidden="true"></span>' + escapeHtml(track.label) + '</h2>' +
        '<p>' + escapeHtml(track.blurb) + '</p></div>' +
        '<a href="#/learn?track=' + track.id + '">All ' + modules.length + ' modules →</a></div>' +
        '<div class="module-grid">' +
        modules.slice(0, 3).map(function (module) { return moduleCard(module, module.tier); }).join('') +
        '</div></section>';
    });

    html += '<section class="home-cta"><div><h2>Ten minutes is enough to start.</h2>' +
      '<p>Pick the next lesson, read one step, and answer one question. The rest follows.</p></div>' +
      '<a class="btn btn-primary btn-lg" href="' + startHref + '">' + escapeHtml(startLabel) + ' →</a></section>';

    return html + '</div>';
  }

  /* ---------------- learn index ---------------- */

  function renderLearn(trackId) {
    var activeTrack = null;
    TRACKS.forEach(function (track) {
      if (track.id === trackId) activeTrack = track;
    });

    var visibleTracks = activeTrack ? [activeTrack] : TRACKS;
    var visibleModules = [];
    visibleTracks.forEach(function (track) {
      visibleModules = visibleModules.concat(modulesFor(track));
    });
    var visibleLessons = visibleModules.reduce(function (sum, module) { return sum + module.lessons.length; }, 0);

    var html = '<div class="layout-full"><div class="page-head"><h1>' + (activeTrack ? escapeHtml(activeTrack.label) : 'All lessons') + '</h1>' +
      '<p>' + visibleLessons + ' lessons across ' + visibleModules.length + ' modules. Choose a subject, or work through a track from beginner to advanced.</p></div>';

    html += '<div class="learn-filters">' +
      '<a class="filter-chip' + (activeTrack ? '' : ' is-active') + '" href="#/learn">All subjects</a>' +
      TRACKS.map(function (track) {
        return '<a class="filter-chip' + (activeTrack && activeTrack.id === track.id ? ' is-active' : '') + '" href="#/learn?track=' + track.id + '">' + escapeHtml(track.label) + '</a>';
      }).join('') + '</div>';

    visibleTracks.forEach(function (track) {
      var modules = modulesFor(track);
      if (!modules.length) return;

      html += '<section class="tier-block track-section" data-tone="' + track.tone + '" style="margin-top:26px"><div class="track-head"><div>' +
        '<h2><span class="track-dot" aria-hidden="true"></span>' + escapeHtml(track.label) + '</h2><p>' + escapeHtml(track.blurb) + '</p></div>' +
        '<span class="filter-count">' + modules.length + ' modules</span></div>' +
        '<div class="stack-list">';

      modules.forEach(function (module) {
        html += '<section class="card">' +
          '<div class="module-card-top"><span class="module-num">' + module.num + '</span>' +
          '<span class="tier-chip ' + module.tier.toLowerCase() + '">' + module.tier + '</span></div>' +
          '<h2 class="learn-module-title">' + escapeHtml(module.title) + '</h2>' +
          '<p class="rail-note">' + escapeHtml(module.blurb) + '</p>' +
          '<div class="learn-lessons">' +
          module.lessons.map(function (lesson, index) {
            return '<a class="learn-lesson' + (isDone(lesson.id) ? ' is-done' : '') + '" href="#/learn/' + lesson.id + '">' +
              '<span class="learn-lesson-num">' + String(index + 1).padStart(2, '0') + '</span>' +
              '<span class="learn-lesson-title">' + escapeHtml(lesson.title) + '</span>' +
              '<span class="learn-lesson-time">' + (lesson.minutes || 6) + ' min</span>' +
              (isDone(lesson.id) ? '<span class="learn-check">✓</span>' : '') + '</a>';
          }).join('') +
          '</div></section>';
      });

      html += '</div></section>';
    });

    return html + '</div>';
  }

  /* ---------------- lesson ---------------- */

  var lessonState = { id: null, step: 0 };

  function renderLesson(id, stepNumber) {
    var entry = lessonById.get(id);
    if (!entry) {
      renderNotFound();
      return;
    }

    var lesson = entry.lesson;
    var total = lesson.steps.length;

    if (lessonState.id !== id) {
      lessonState.id = id;
      lessonState.step = 0;
    }

    var step = stepNumber == null ? lessonState.step : stepNumber - 1;
    if (!isFinite(step)) step = 0;
    step = Math.max(0, Math.min(total - 1, step));
    lessonState.step = step;

    progress.last = id;
    saveProgress();

    var current = lesson.steps[step];
    var nextEntry = lessonEntries[entry.globalIndex + 1];

    var html = '<div class="layout">' + sidebar(id) + '<main class="main">';
    var moduleTrack = trackFor(entry.module);
    html += crumbs([
      { label: 'Learn', href: '#/learn' },
      { label: moduleTrack.name, href: '#/learn?track=' + moduleTrack.id },
      { label: entry.module.num + ' · ' + entry.module.title, href: '#/learn/' + entry.module.lessons[0].id },
      { label: 'Lesson ' + (entry.lessonIndex + 1) + ' of ' + entry.module.lessons.length }
    ]);

    html += '<header class="lesson-head">' +
      '<h1 class="lesson-title">' + escapeHtml(lesson.title) + '</h1>' +
      '<p class="lesson-sub">' + escapeHtml(lesson.summary) + '</p>' +
      '<div class="lesson-meta">' +
      '<span class="tier-chip ' + entry.module.tier.toLowerCase() + '">' + entry.module.tier + '</span>' +
      '<span class="dot"></span><span>' + (lesson.minutes || 6) + ' min</span>' +
      '<span class="dot"></span><span>' + total + ' steps</span>' +
      (isDone(id) ? '<span class="dot"></span><span class="done-flag">✓ completed</span>' : '') +
      '<span class="keys"><kbd>←</kbd><kbd>→</kbd> to step</span>' +
      '</div></header>';

    html += '<div class="stepper">' + lesson.steps.map(function (item, index) {
      var cls = 'step-chip' + (index === step ? ' is-active' : '') + (index < step ? ' is-done' : '');
      return '<button type="button" class="' + cls + '" data-step="' + (index + 1) + '">' +
        '<span class="chip-num">' + (index + 1) + '</span>' + escapeHtml(item.title) + '</button>';
    }).join('') + '</div>';

    html += '<div class="step-body-grid"><article class="step">';
    html += '<div class="step-kicker"><span>Step ' + (step + 1) + ' / ' + total + '</span>' +
      '<span class="kicker-kind">' + escapeHtml(current.kind || 'Concept') + '</span></div>';
    html += '<h2 class="step-title">' + escapeHtml(current.title) + '</h2>';
    html += '<div class="prose">' + renderProse(current.body) + '</div>';
    if (current.code) html += codeCard(current.code);
    if (current.viz) html += renderViz(current.viz);
    if (current.callout) html += callout(current.callout);

    html += '<div class="lesson-foot">';
    if (step > 0) {
      html += '<button type="button" class="btn btn-sm" data-step="' + step + '">← Back</button>';
    } else {
      html += '<a class="btn btn-sm btn-ghost" href="#/learn">← All lessons</a>';
    }
    html += '<span class="spacer"></span>';
    if (isDone(id)) {
      html += '<span class="done-flag">✓ Completed</span>';
    } else {
      html += '<button type="button" class="btn btn-sm" id="completeBtn">Mark complete</button>';
    }
    if (step < total - 1) {
      html += '<button type="button" class="btn btn-sm btn-primary" data-step="' + (step + 2) + '">' +
        '<span><span class="next-label">Next</span><span class="next-title">' + escapeHtml(lesson.steps[step + 1].title) + '</span></span> →</button>';
    } else if (nextEntry) {
      html += '<a class="btn btn-sm btn-primary" href="#/learn/' + nextEntry.lesson.id + '">' +
        '<span><span class="next-label">Next lesson</span><span class="next-title">' + escapeHtml(nextEntry.lesson.title) + '</span></span> →</a>';
    }
    html += '</div></article>';

    html += '<aside class="rail"><div class="rail-card rail-steps-card">' +
      '<div class="rail-title"><span>In this lesson</span><span>' + (step + 1) + '/' + total + '</span></div>' +
      '<div class="rail-steps">' + lesson.steps.map(function (item, index) {
        var cls = 'rail-step' + (index === step ? ' is-active' : '');
        return '<button type="button" class="' + cls + '" data-step="' + (index + 1) + '">' +
          '<span class="rail-step-num">' + (index + 1) + '</span><span>' + escapeHtml(item.title) + '</span></button>';
      }).join('') + '</div></div>';

    if (lesson.ref) {
      html += '<div class="rail-card"><div class="rail-title"><span>' + escapeHtml(lesson.ref.title || 'Complexity') + '</span></div><div class="complexity">' +
        lesson.ref.complexity.map(function (row) {
          return '<div class="complexity-row"><span>' + escapeHtml(row[0]) + '</span><code>' + escapeHtml(row[1]) + '</code></div>';
        }).join('') + '</div>' +
        (lesson.ref.note ? '<p class="rail-note" style="margin-top:10px">' + escapeHtml(lesson.ref.note) + '</p>' : '') +
        '</div>';
    }

    html += '</aside></div></main></div>';

    app.innerHTML = html;
    bindLesson();
  }

  function bindLesson() {
    app.querySelectorAll('[data-step]').forEach(function (element) {
      element.addEventListener('click', function () {
        goToStep(Number(element.getAttribute('data-step')) - 1);
      });
    });

    var completeBtn = document.getElementById('completeBtn');
    if (completeBtn) {
      completeBtn.addEventListener('click', function () {
        markDone(lessonState.id);
        renderLesson(lessonState.id, lessonState.step + 1);
      });
    }
  }

  function goToStep(index) {
    var entry = lessonById.get(lessonState.id);
    if (!entry) return;

    var total = entry.lesson.steps.length;
    var step = Math.max(0, Math.min(total - 1, index));
    var hash = '#/learn/' + lessonState.id + (step === 0 ? '' : '?step=' + (step + 1));

    history.replaceState(null, '', hash);
    renderLesson(lessonState.id, step + 1);

    var head = app.querySelector('.lesson-head');
    if (head && window.scrollY > 140) {
      head.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------------- practice ---------------- */

  function renderPractice() {
    var html = '<div class="layout-full"><div class="page-head"><h1>Practice</h1>' +
      '<p>Two questions per module. Answer, then read the explanation — that is where the learning happens.</p></div>';

    var orderedQuizzes = QUIZZES.slice().sort(function (a, b) {
      var ai = COURSE.modules.findIndex(function (module) { return module.id === a.module; });
      var bi = COURSE.modules.findIndex(function (module) { return module.id === b.module; });
      return ai - bi;
    });

    orderedQuizzes.forEach(function (quiz) {
      var module = COURSE.modules.find(function (item) { return item.id === quiz.module; });

      html += '<section class="card quiz-card">' +
        '<div class="rail-title"><span>' + escapeHtml(module ? module.num + ' · ' + module.title : 'Quiz') + '</span>' +
        '<span>' + quiz.questions.length + ' questions</span></div>';

      quiz.questions.forEach(function (question) {
        html += '<div class="quiz-q" style="margin-top:14px">' + question.q + '</div>' +
          '<div class="quiz-options" data-answer="' + question.answer + '">' +
          question.options.map(function (option, index) {
            return '<button type="button" class="quiz-option" data-choice="' + index + '">' +
              '<span class="letter">' + String.fromCharCode(65 + index) + '</span><span>' + option + '</span></button>';
          }).join('') + '</div>' +
          '<div class="quiz-why" hidden>' + question.why + '</div>';
      });

      html += '</section>';
    });

    return html + '</div>';
  }

  function bindPractice() {
    app.querySelectorAll('.quiz-options').forEach(function (group) {
      var answer = Number(group.getAttribute('data-answer'));
      var explanation = group.parentElement.querySelector('.quiz-why');

      group.querySelectorAll('.quiz-option').forEach(function (button) {
        button.addEventListener('click', function () {
          var choice = Number(button.getAttribute('data-choice'));
          group.querySelectorAll('.quiz-option').forEach(function (option) {
            option.disabled = true;
          });

          if (choice === answer) {
            button.classList.add('is-correct');
          } else {
            button.classList.add('is-wrong');
            var correct = group.querySelector('[data-choice="' + answer + '"]');
            if (correct) correct.classList.add('is-correct');
          }
          if (explanation) explanation.hidden = false;
        });
      });
    });
  }

  /* ---------------- cheatsheets ---------------- */

  function renderCheatsheets() {
    var html = '<div class="layout-full"><div class="page-head"><h1>Cheatsheets</h1>' +
      '<p>The tables worth having open while you solve something. Costs are average case unless stated otherwise.</p></div>' +
      '<div class="cheat-grid">';

    CHEATSHEETS.forEach(function (sheet) {
      html += '<section class="card cheat-section"><h2>' + escapeHtml(sheet.title) + '</h2>' +
        '<p>' + escapeHtml(sheet.blurb) + '</p>' +
        '<div class="table-scroll"><table class="data"><thead><tr>' +
        sheet.head.map(function (heading) { return '<th>' + escapeHtml(heading) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        sheet.rows.map(function (row) {
          return '<tr>' + row.map(function (cell) { return '<td>' + escapeHtml(cell) + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '</tbody></table></div></section>';
    });

    return html + '</div></div>';
  }

  /* ---------------- challenges ---------------- */

  function renderChallenges() {
    var html = '<div class="layout-full"><div class="page-head"><h1>Challenges</h1>' +
      '<p>' + CHALLENGES.length + ' problems in the order they appear in the course. Try for ten minutes before opening the hints, and only open the solution after you have something working.</p></div>' +
      '<div class="stack-list">';

    CHALLENGES.forEach(function (challenge, index) {
      html += '<details class="challenge"><summary>' +
        '<span class="num">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<span>' + escapeHtml(challenge.title) + '</span>' +
        '<span class="diff ' + challenge.difficulty.toLowerCase() + '">' + challenge.difficulty + '</span>' +
        '</summary><div class="challenge-body">' +
        '<div class="prose">' + renderProse(challenge.prompt) + '</div>' +
        '<ul class="hints">' + challenge.hints.map(function (hint) { return '<li>' + hint + '</li>'; }).join('') + '</ul>' +
        codeCard({ lang: 'javascript · solution', text: challenge.solution }) +
        '<p class="rail-note"><strong>' + escapeHtml(challenge.complexity) + '</strong></p>' +
        '</div></details>';
    });

    return html + '</div></div>';
  }

  /* ---------------- progress page ---------------- */

  function renderProgress() {
    var done = doneCount();
    var pct = totalLessons ? Math.round((done / totalLessons) * 100) : 0;
    var minutesDone = lessonEntries.reduce(function (sum, entry) {
      return isDone(entry.lesson.id) ? sum + (entry.lesson.minutes || 0) : sum;
    }, 0);

    var html = '<div class="layout-full"><div class="page-head"><h1>Progress</h1>' +
      '<p>Saved in this browser only. No account, no sync — just a record of the work you have put in.</p></div>' +
      '<div class="stat-grid">' +
      '<div class="stat-card"><strong>' + done + '</strong><span>lessons completed</span></div>' +
      '<div class="stat-card"><strong>' + pct + '%</strong><span>of the course</span></div>' +
      '<div class="stat-card"><strong>' + (totalLessons - done) + '</strong><span>lessons left</span></div>' +
      '<div class="stat-card"><strong>' + Math.round(minutesDone / 60) + 'h</strong><span>of material read</span></div>' +
      '</div>';

    html += '<section class="card" style="margin-top:18px"><div class="rail-title"><span>By module</span><span>' + COURSE.modules.length + '</span></div>';

    COURSE.modules.forEach(function (module) {
      var moduleDone = module.lessons.filter(function (lesson) { return isDone(lesson.id); }).length;
      var modulePct = Math.round((moduleDone / module.lessons.length) * 100);
      html += '<div class="progress-module"><div>' +
        '<h4>' + escapeHtml(module.num + ' · ' + module.title) + '</h4>' +
        '<p>' + moduleDone + ' of ' + module.lessons.length + ' lessons</p>' +
        '<div class="progress-bar" style="margin-top:6px"><span style="width:' + modulePct + '%"></span></div>' +
        '</div><div class="pct">' + modulePct + '%</div></div>';
    });

    html += '</section>';

    var resume = progress.last && lessonById.get(progress.last) ? lessonById.get(progress.last) : lessonEntries[0];
    html += '<div class="hero-actions" style="margin-top:20px">' +
      (resume ? '<a class="btn btn-primary" href="#/learn/' + resume.lesson.id + '">Continue: ' + escapeHtml(resume.lesson.title) + ' →</a>' : '') +
      '<button type="button" class="btn btn-ghost" id="resetProgress">Reset progress</button>' +
      '</div>';

    return html + '</div>';
  }

  function bindProgress() {
    var reset = document.getElementById('resetProgress');
    if (!reset) return;
    reset.addEventListener('click', function () {
      if (!window.confirm('Reset all saved progress in this browser?')) return;
      progress = { done: {}, last: null };
      saveProgress();
      route();
    });
  }

  /* ---------------- search ---------------- */

  var searchItems = [];
  var searchState = { items: [], index: 0 };
  var modal = document.getElementById('searchModal');
  var searchInput = document.getElementById('searchInput');
  var searchResults = document.getElementById('searchResults');

  function buildSearch() {
    lessonEntries.forEach(function (entry) {
      searchItems.push({
        title: entry.lesson.title,
        meta: trackFor(entry.module).name + ' · ' + entry.module.num + ' · ' + entry.module.title,
        href: '#/learn/' + entry.lesson.id
      });
    });
    CHALLENGES.forEach(function (challenge) {
      searchItems.push({ title: challenge.title, meta: 'Challenge · ' + challenge.difficulty, href: '#/challenges' });
    });
    CHEATSHEETS.forEach(function (sheet) {
      searchItems.push({ title: sheet.title, meta: 'Cheatsheet', href: '#/cheatsheets' });
    });
    QUIZZES.forEach(function (quiz) {
      searchItems.push({ title: quiz.title + ' quiz', meta: 'Practice', href: '#/practice' });
    });
  }

  function renderSearch(query) {
    var needle = query.trim().toLowerCase();
    var matches = needle
      ? searchItems.filter(function (item) {
          return (item.title + ' ' + item.meta).toLowerCase().indexOf(needle) !== -1;
        })
      : searchItems.slice(0, 8);

    searchState.items = matches.slice(0, 20);
    searchState.index = 0;

    if (!searchState.items.length) {
      searchResults.innerHTML = '<div class="search-empty">No matches for “' + escapeHtml(query) + '”.</div>';
      return;
    }

    searchResults.innerHTML = searchState.items.map(function (item, index) {
      return '<button type="button" class="search-result' + (index === 0 ? ' is-sel' : '') + '" data-href="' + item.href + '">' +
        '<span class="r-title">' + escapeHtml(item.title) + '</span>' +
        '<span class="r-meta">' + escapeHtml(item.meta) + '</span></button>';
    }).join('');
  }

  function moveSelection(delta) {
    if (!searchState.items.length) return;
    searchState.index = (searchState.index + delta + searchState.items.length) % searchState.items.length;
    searchResults.querySelectorAll('.search-result').forEach(function (element, index) {
      element.classList.toggle('is-sel', index === searchState.index);
    });
  }

  function openSelected() {
    var item = searchState.items[searchState.index];
    if (!item) return;
    closeSearch();
    location.hash = item.href;
  }

  function openSearch() {
    modal.hidden = false;
    searchInput.value = '';
    renderSearch('');
    searchInput.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeSearch() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  /* ---------------- routing ---------------- */

  function setActiveNav(section) {
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === section);
    });
  }

  function renderNotFound() {
    app.innerHTML = '<div class="layout-full"><div class="page-head"><h1>Page not found</h1>' +
      '<p>That lesson does not exist. Try the lesson index.</p></div>' +
      '<div class="hero-actions"><a class="btn btn-primary" href="#/learn">All lessons</a>' +
      '<a class="btn" href="#/">Home</a></div></div>';
  }

  function route() {
    var raw = location.hash.replace(/^#/, '');
    if (!raw) raw = '/';

    var parts = raw.split('?');
    var path = parts[0] || '/';
    var params = new URLSearchParams(parts[1] || '');

    window.scrollTo(0, 0);

    if (path === '/' || path === '') {
      setActiveNav(null);
      app.innerHTML = renderHome();
      return;
    }

    if (path === '/learn') {
      setActiveNav('learn');
      app.innerHTML = renderLearn(params.get('track'));
      return;
    }

    if (path.indexOf('/learn/') === 0) {
      setActiveNav('learn');
      var stepParam = params.get('step');
      renderLesson(path.slice('/learn/'.length), stepParam ? Number(stepParam) : null);
      return;
    }

    if (path === '/practice') {
      setActiveNav('practice');
      app.innerHTML = renderPractice();
      bindPractice();
      return;
    }

    if (path === '/cheatsheets') {
      setActiveNav('cheatsheets');
      app.innerHTML = renderCheatsheets();
      return;
    }

    if (path === '/challenges') {
      setActiveNav('challenges');
      app.innerHTML = renderChallenges();
      return;
    }

    if (path === '/progress') {
      setActiveNav('progress');
      app.innerHTML = renderProgress();
      bindProgress();
      return;
    }

    setActiveNav(null);
    renderNotFound();
  }

  /* ---------------- global events ---------------- */

  function isTyping(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  document.addEventListener('click', function (event) {
    var copyButton = event.target.closest ? event.target.closest('.copy-btn') : null;
    if (copyButton) {
      var index = Number(copyButton.getAttribute('data-code'));
      var text = codeStore[index];
      if (text != null && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyButton.textContent = 'Copied';
          setTimeout(function () { copyButton.textContent = 'Copy'; }, 1400);
        }, function () {});
      }
    }

    var result = event.target.closest ? event.target.closest('.search-result') : null;
    if (result) {
      closeSearch();
      location.hash = result.getAttribute('data-href');
    }
  });

  document.getElementById('searchBtn').addEventListener('click', openSearch);
  document.querySelector('[data-close-search]').addEventListener('click', closeSearch);

  searchInput.addEventListener('input', function () {
    renderSearch(searchInput.value);
  });

  document.addEventListener('keydown', function (event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (modal.hidden) openSearch();
      else closeSearch();
      return;
    }

    if (!modal.hidden) {
      if (event.key === 'Escape') closeSearch();
      else if (event.key === 'ArrowDown') { event.preventDefault(); moveSelection(1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); moveSelection(-1); }
      else if (event.key === 'Enter') { event.preventDefault(); openSelected(); }
      return;
    }

    if (isTyping(event.target)) return;
    if (location.hash.indexOf('#/learn/') !== 0) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToStep(lessonState.step + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToStep(lessonState.step - 1);
    }
  });

  document.getElementById('themeBtn').addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('jsdsa:theme', next);
    } catch (error) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#0d1117' : '#ffffff');
  });

  buildSearch();
  window.addEventListener('hashchange', route);
  route();
})();

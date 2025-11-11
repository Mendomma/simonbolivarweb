    /**************************************
     * Datos de ejemplo - reemplace por API
     **************************************/
    const cursosData = [
      { id: "COM01", title: "Comunicación", img: "../assets/images/curso_comunicacion.png", grade: "2do grado", aula: "Aula 1", teacher: "Sra. Valdez", progress: 29, modality: "Presencial" },
      { id: "MAT02", title: "Matemáticas", img: "../assets/images/curso_matematica.png", grade: "2do grado", aula: "Aula 2", teacher: "Sr. Ramírez", progress: 43, modality: "Virtual" },
      { id: "CYA03", title: "Ciencia y Ambiente", img: "../assets/images/curso_ciencias.png", grade: "2do grado", aula: "Aula 3", teacher: "Sra. Torres", progress: 23, modality: "Presencial" },
      { id: "PS04", title: "Personal Social", img: "../assets/images/curso_social.png", grade: "2do grado", aula: "Aula 4", teacher: "Sra. Huamán", progress: 51, modality: "Presencial" },
      { id: "EF05", title: "Educación Física", img: "../assets/images/curso_fisica.png", grade: "2do grado", aula: "Patio", teacher: "Prof. García", progress: 18, modality: "Presencial" },
      { id: "EA06", title: "Educación Artística", img: "../assets/images/curso_artistica.png", grade: "2do grado", aula: "Sala de Arte", teacher: "Sra. López", progress: 37, modality: "Presencial" },
      { id: "ING07", title: "Inglés", img: "../assets/images/curso_ingles.png", grade: "2do grado", aula: "Aula 7", teacher: "Mtra. Smith", progress: 12, modality: "Virtual (opcional)" },
      { id: "COMPU08", title: "Computación", img: "../assets/images/curso_computacion.png", grade: "2do grado", aula: "Laboratorio", teacher: "Sr. Pérez", progress: 64, modality: "Laboratorio" }
    ];

    const actividadesData = [
      { title: "Tarea lectura: 'Cuento corto'", course: "Comunicación", due: "05/10/2025 11:59 PM", state: "Por entregar" },
      { title: "Ficha matemática - Sumas", course: "Matemáticas", due: "06/10/2025 11:59 PM", state: "Por entregar" },
      { title: "Experimento en clase", course: "Ciencia y Ambiente", due: "08/10/2025 9:00 AM", state: "En revisión" },
      { title: "Dibujo libre", course: "Educación Artística", due: "10/10/2025 11:59 PM", state: "Por entregar" }
    ];

    /***************
     * Render cards *
     ***************/
    const grid = document.getElementById('cursos-grid');

    function createCourseCard(c) {
      const article = document.createElement('article');
      article.className = 'curso-card';
      article.setAttribute('role','listitem');
      article.tabIndex = 0;
      article.innerHTML = `
        <div class="card-media">
          <img src="${c.img}" alt="Imagen del curso ${c.title}" loading="lazy">
        </div>

        <div class="card-body">
          <div class="progress-row">
            <span class="progress-badge" aria-hidden="true">${c.progress}%</span>
            <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${c.progress}">
              <div class="progress-fill" style="width: ${c.progress}%;"></div>
            </div>
          </div>

          <h4 class="curso-title">${c.title}</h4>
          <p class="curso-meta">${c.id} · ${c.modality}</p>

          <div class="curso-footer">
            <div class="teacher">
              <img src="../assets/images/teacher_placeholder.png" alt="" class="avatar-sm" loading="lazy">
              <div class="teacher-info">
                <div class="teacher-name">${c.teacher}</div>
                <div class="teacher-sub">${c.grade} · ${c.aula}</div>
              </div>
            </div>
            <button class="btn-entrar" data-course-id="${c.id}" aria-label="Entrar al curso ${c.title}">Entrar</button>
          </div>
        </div>
      `;
      // attach dataset for later use
      article.dataset.courseId = c.id;
      article.dataset.courseTitle = c.title;
      return article;
    }

    function renderCourses(list) {
      grid.innerHTML = '';
      list.forEach(c => grid.appendChild(createCourseCard(c)));
    }

    renderCourses(cursosData);

    /**********************
     * Render actividades  *
     **********************/
    const actList = document.getElementById('actividades-list');
    function renderActivities(list) {
      actList.innerHTML = '';
      list.forEach(a => {
        const li = document.createElement('li');
        li.className = 'activity-item';
        li.innerHTML = `
          <div class="activity-left">
            <div class="activity-type">📌</div>
          </div>
          <div class="activity-main">
            <div class="activity-title">${a.title}</div>
            <div class="activity-meta">${a.course} · Vence: ${a.due}</div>
          </div>
          <div class="activity-state"><span class="badge small">${a.state}</span></div>
        `;
        actList.appendChild(li);
      });
    }
    renderActivities(actividadesData);

    /***********************
     * Sidebar / UI toggle  *
     ***********************/
    const sidebarBtn = document.getElementById('toggle-sidebar');
    const sidebar = document.getElementById('sidebar');
    sidebarBtn.addEventListener('click', () => {
      const expanded = sidebarBtn.getAttribute('aria-expanded') === 'true';
      sidebarBtn.setAttribute('aria-expanded', String(!expanded));
      sidebar.classList.toggle('open');
      document.body.classList.toggle('sidebar-open');
    });

    // Nav interactions: marcar activo y simular cambio de sección
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        // si es Cerrar sesión
        if (item.id === 'btn-logout') return;
        navItems.forEach(n => n.classList.remove('nav-active'));
        item.classList.add('nav-active');
        // opcional: puedes mostrar secciones internas aquí
        // ejemplo: si data-section === 'cursos' mostrar grid
        // por ahora solo manejamos el estilo activo
      });
      // keyboard support
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.click();
        }
      });
    });

    // Cerrar sesión: limpia localStorage (opcional) y redirige a login
    const logoutBtn = document.getElementById('btn-logout');
    logoutBtn.addEventListener('click', () => {
      // limpia estado local (opcional)
      // localStorage.removeItem('estudianteNombre');
      // redirige a la pantalla de login
      window.location.href = 'simonclass_login_estudiantes.html';
    });

    // Brand click: volver a "pantalla inicial" (simula reingreso)
    document.getElementById('brand-link').addEventListener('click', (e) => {
      e.preventDefault();
      // Si deseas limpiar sesión al volver, puedes descomentar:
      // localStorage.removeItem('estudianteNombre');
      window.location.href = 'simonclass_login_estudiantes.html';
    });

    // Cargar nombre del estudiante desde localStorage si existe
    const nombreGuardado = localStorage.getItem("estudianteNombre");
    if (nombreGuardado) {
      document.getElementById("nombre-estudiante").textContent = nombreGuardado;
    }

    // Filtro demo
    document.getElementById('filter-period').addEventListener('change', (e) => {
      if (e.target.value === 'todos') renderCourses(cursosData);
      else renderCourses(cursosData);
    });

    /******************************************
     * Abrir detalle del curso (en la misma ventana)
     ******************************************/
    const courseDetail = document.getElementById('course-detail');
    const courseTitle = document.getElementById('course-title');
    const courseSubtitle = document.getElementById('course-subtitle');
    const backBtn = document.getElementById('back-to-courses');

    function openCourseDetailById(id) {
      const curso = cursosData.find(x => x.id === id) || {};
      const title = curso.title || id;
      courseTitle.textContent = title;
      courseSubtitle.textContent = `${curso.id || ''} · ${curso.modality || ''} · ${curso.grade || ''}`;
      // mostrar detalle (ocultar grid)
      document.querySelector('.cursos').scrollIntoView({behavior:'smooth'});
      document.querySelector('.cursos').classList.add('hidden');
      courseDetail.classList.remove('hidden');
      courseDetail.setAttribute('aria-hidden', 'false');
      // seleccionar pestaña por defecto (silabo)
      selectTab('silabo');
    }

    // Delegación: click en grid (tarjeta o botón entrar)
    document.getElementById('cursos-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-entrar');
      const card = e.target.closest('.curso-card');
      if (btn) {
        const id = btn.dataset.courseId;
        openCourseDetailById(id);
        return;
      }
      if (card) {
        const id = card.dataset.courseId;
        openCourseDetailById(id);
        return;
      }
    });

    // keyboard accessibility: Enter on card opens
    document.getElementById('cursos-grid').addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.curso-card')) {
        e.preventDefault();
        const card = e.target.closest('.curso-card');
        openCourseDetailById(card.dataset.courseId);
      }
    });

    backBtn.addEventListener('click', () => {
      courseDetail.classList.add('hidden');
      courseDetail.setAttribute('aria-hidden', 'true');
      document.querySelector('.cursos').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /**********************
     * Tabs funcionalidad  *
     **********************/
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanels = document.querySelectorAll('[data-tabpanel]');

    function selectTab(tabName) {
      tabButtons.forEach(b => {
        const isActive = b.dataset.tab === tabName;
        b.classList.toggle('tab-active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      tabPanels.forEach(p => p.classList.add('hidden'));
      const target = document.getElementById(tabName);
      if (target) target.classList.remove('hidden');
    }

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        selectTab(btn.dataset.tab);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          btn.click();
        }
      });
    });

    /****************************************
     * Acordeón meses y semanas (delegación) *
     ****************************************/
    const monthsAccordion = document.getElementById('months-accordion');
    monthsAccordion.addEventListener('click', (e) => {
      const monthToggle = e.target.closest('.month-toggle');
      if (monthToggle) {
        const month = monthToggle.closest('.month');
        const body = month.querySelector('.month-body');
        const expanded = monthToggle.getAttribute('aria-expanded') === 'true';
        monthToggle.setAttribute('aria-expanded', String(!expanded));
        body.classList.toggle('hidden', expanded);
        return;
      }
      const weekToggle = e.target.closest('.week-toggle');
      if (weekToggle) {
        const week = weekToggle.closest('.week');
        const body = week.querySelector('.week-body');
        const expanded = weekToggle.getAttribute('aria-expanded') === 'true';
        weekToggle.setAttribute('aria-expanded', String(!expanded));
        body.classList.toggle('hidden', expanded);
        return;
      }
    });

    // keyboard support for accordion
    monthsAccordion.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && (e.target.classList.contains('month-toggle') || e.target.classList.contains('week-toggle'))) {
        e.preventDefault();
        e.target.click();
      }
    });

    // Escape para cerrar detalle
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!courseDetail.classList.contains('hidden')) backBtn.click();
      }
    });
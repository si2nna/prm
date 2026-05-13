// ==UserScript==
// @name         호씨나표 CRACK 프롬프트 관리기 v2.3
// @namespace    http://tampermonkey.net/
// @version      2.3
// @description  오른쪽 사이드바 패널, 웹페이지 폼 자동입력, 다운로드 내역 없이 조용히 폴더 직접 저장(덮어쓰기) 지원, JPG 추가
// @match        *://crack.wrtn.ai/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        .magic-btn-forced {
            position: fixed !important; bottom: 30px !important; right: 30px !important;
            width: 60px !important; height: 60px !important; border-radius: 50% !important;
            background: #18181b !important; border: 2px solid #fbbf24 !important;
            color: #fbbf24 !important; display: flex !important; justify-content: center !important;
            align-items: center !important; font-size: 28px !important; cursor: pointer !important;
            z-index: 999999998 !important; box-shadow: 0 4px 15px rgba(0,0,0,0.8) !important;
            transition: transform 0.2s;
        }
        .magic-btn-forced:hover { transform: scale(1.1); }

        .magic-sidebar {
            position: fixed; top: 0; right: -500px;
            width: 450px; height: 100vh; background: #18181b;
            border-left: 2px solid #fbbf24; padding: 20px; color: #f4f4f5;
            z-index: 999999999; box-shadow: -5px 0 20px rgba(0,0,0,0.8);
            box-sizing: border-box; overflow-y: auto; overflow-x: hidden;
            transition: right 0.3s ease-in-out;
        }
        .magic-sidebar.open { right: 0; }

        .magic-sidebar-header {
            display: flex; justify-content: space-between; align-items: center;
            border-bottom: 1px solid #3f3f46; padding-bottom: 10px; margin-bottom: 15px;
        }
        .magic-sidebar-header h2 { color: #fbbf24; margin: 0; font-size: 18px; }
        .magic-btn-close-icon {
            background: transparent; border: none; color: #a1a1aa; font-size: 20px;
            cursor: pointer; transition: color 0.2s;
        }
        .magic-btn-close-icon:hover { color: #e11d48; }

        .magic-accordion-header {
            background: #27272a; border: 1px solid #3f3f46; border-radius: 8px; padding: 15px;
            margin-bottom: 10px; cursor: pointer; font-weight: bold; color: #fbbf24;
            font-size: 14px; transition: background 0.2s; display: flex; justify-content: space-between;
            align-items: center;
        }
        .magic-accordion-header:hover { background: #3f3f46; }
        .magic-accordion-header::after { content: '▼'; font-size: 12px; color: #a1a1aa; transition: transform 0.3s; }
        .magic-accordion-header.active::after { transform: rotate(180deg); }

        .magic-accordion-content { display: none; padding: 0 5px 15px 5px; margin-bottom: 15px; }

        .magic-sub-section { padding-bottom: 15px; }
        .magic-sub-section-title { color: #fbbf24; font-size: 13px; font-weight: bold; margin-bottom: 8px; display: block; }

        .magic-controls { display: flex; gap: 6px; margin-bottom: 10px; align-items: center; }
        .sort-select { flex: 0 0 auto; width: 70px; padding: 8px 4px; background: #27272a; color: #a1a1aa; border: 1px solid #52525b; border-radius: 4px; outline: none; font-size: 12px; cursor: pointer; }
        .magic-controls select.list-select, .magic-controls input {
            flex: 1.5; min-width: 0; padding: 8px; background: #18181b; color: white; border: 1px solid #52525b; border-radius: 4px; outline: none; text-overflow: ellipsis;
        }
        .magic-controls select:focus, .magic-controls input:focus { border-color: #fbbf24; }

        .btn-action { flex: 0 0 auto; padding: 8px 10px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px; transition: opacity 0.2s; white-space: nowrap; }
        .btn-action:hover { opacity: 0.8; }
        .btn-save { background: #059669; color: white; }
        .btn-delete { background: #e11d48; color: white; }
        .btn-inject { background: #3b82f6; color: white; width: 100%; margin-bottom: 10px; padding: 10px !important; font-size: 13px;}

        .magic-accordion-content textarea {
            width: 100%; padding: 10px; margin-bottom: 8px; background: #18181b; color: white; border: 1px solid #52525b;
            border-radius: 4px; box-sizing: border-box; font-family: inherit; resize: vertical; min-height: 80px; outline: none;
        }
        .magic-accordion-content textarea:focus { border-color: #fbbf24; }

        .tag-container {
            display: flex; flex-wrap: wrap; gap: 6px; padding: 10px; background: #18181b;
            border: 1px dashed #52525b; border-radius: 4px; min-height: 44px; align-items: flex-start; box-sizing: border-box;
        }
        .tag-container:empty::before { content: '추가된 키워드가 없습니다.'; color: #52525b; font-size: 12px; line-height: 22px; }
        .tag-chip {
            background: #fbbf24; color: #18181b; border-radius: 12px; font-size: 12px;
            font-weight: bold; display: inline-flex; align-items: center; overflow: hidden;
        }
        .tag-text { padding: 5px 8px; cursor: pointer; transition: background 0.1s; }
        .tag-text:hover { background: #f59e0b; }
        .tag-del {
            padding: 5px 8px; cursor: pointer; background: #eab308; color: #b45309;
            border-left: 1px solid #d97706; font-size: 14px; font-weight: bold;
        }
        .tag-del:hover { background: #f87171; color: white; }

        .custom-file-upload {
            border: 1px solid #52525b; display: inline-block; padding: 8px 12px; cursor: pointer;
            background: #27272a; color: white; border-radius: 4px; box-sizing: border-box;
            text-align: center; font-size: 13px; margin-bottom: 5px;
        }
        .custom-file-upload:hover { border-color: #fbbf24; }
        input[type="file"] { display: none; }

        .btn-close-bottom { width: 100%; padding: 12px !important; margin-top: 10px; background: transparent !important; color: #a1a1aa !important; border: 1px solid #52525b !important; border-radius: 6px; cursor: pointer; }
        .btn-close-bottom:hover { background: #27272a !important; }

        .toast-msg {
            position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
            background: #059669; color: white; padding: 10px 20px; border-radius: 20px;
            font-size: 14px; font-weight: bold; z-index: 9999999999; opacity: 0; transition: opacity 0.3s;
            pointer-events: none; box-shadow: 0 4px 10px rgba(0,0,0,0.5);
        }
    `;
    document.head.appendChild(style);

    const GROUPS = [
        { id: 'grp_main', label: '1) 메인 프롬프트', items: [{ id: 'main', label: '메인 프롬프트' }] },
        { id: 'grp_start', label: '2) 시작 설정', items: [ { id: 'start_setting', label: '시작 설정' }, { id: 'start_situation', label: '시작 상황' }, { id: 'start_guide', label: '플레이 가이드' } ] },
        { id: 'grp_keyword', label: '3) 키워드북', items: [{ id: 'keyword', label: '키워드북' }] },
        { id: 'grp_detail', label: '4) 상세 설명', items: [{ id: 'detail', label: '상세 설명' }] },
        { id: 'grp_etc', label: '5) 기타', items: [{ id: 'etc', label: '기타 내용' }] },
        { id: 'grp_tools', label: '6) 이미지 유틸리티', items: [{ id: 'img_tool', label: '이미지 컨버터 (EXIF제거/고화질행)', isTool: true }, { id: 'backup_tool', label: '사이드바 데이터 백업/복구', isTool: true }] }
    ];

    const ALL_ITEMS = GROUPS.flatMap(g => g.items).filter(i => !i.isTool);

    let lastActiveElement = null;
    document.addEventListener('focusin', function(e) {
        const sidebar = document.getElementById('magic-sidebar');
        if (sidebar && !sidebar.contains(e.target) && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) {
            lastActiveElement = e.target;
        }
    });

    function showToast(msg) {
        let toast = document.getElementById('magic-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'magic-toast';
            toast.className = 'toast-msg';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.style.opacity = '1';
        setTimeout(() => toast.style.opacity = '0', 2000);
    }

    function injectToReactInput(el, value) {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        const nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;

        const setter = el.tagName === 'TEXTAREA' ? nativeInputValueSetter : nativeInputSetter;

        if (setter) {
            setter.call(el, value);
        } else {
            el.value = value;
        }

        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function addTagChip(val) {
        const container = document.getElementById('keyword_tag_container');
        if (!container) return;
        const chip = document.createElement('div');
        chip.className = 'tag-chip';

        let rawVal = val.replace(/^#/, '');
        chip.setAttribute('data-val', rawVal);

        chip.innerHTML = `
            <span class="tag-text" title="클릭시 복사">#${rawVal}</span>
            <span class="tag-del" title="삭제">×</span>
        `;

        chip.querySelector('.tag-text').onclick = () => {
            navigator.clipboard.writeText(rawVal).then(() => {
                showToast(`'${rawVal}' 복사 완료!`);
            });
        };

        chip.querySelector('.tag-del').onclick = () => chip.remove();
        container.appendChild(chip);
    }

    function createSidebar() {
        if (document.getElementById('magic-sidebar')) return;

        const sidebar = document.createElement('div');
        sidebar.id = 'magic-sidebar';
        sidebar.className = 'magic-sidebar';

        let html = `
            <div class="magic-sidebar-header">
                <h2>✨ 프롬프트 스마트 관리자_by호씨나</h2>
                <button id="magic-btn-close-icon" class="magic-btn-close-icon">✖</button>
            </div>
        `;

        let selectedImageFiles = [];

        GROUPS.forEach(grp => {
            html += `<div class="magic-accordion-header" data-target="content-${grp.id}">${grp.label}</div>`;
            html += `<div class="magic-accordion-content" id="content-${grp.id}">`;

            grp.items.forEach((item, index) => {
                if (index > 0) html += `<hr style="border:0; border-top:1px dashed #3f3f46; margin: 15px 0;">`;

                if (item.id === 'img_tool') {
                    html += `
                    <div class="magic-sub-section">
                        <span class="magic-sub-section-title">► ${item.label}</span>
                        <div style="display:flex; gap:6px; margin-bottom:5px;">
                            <label class="custom-file-upload" style="flex:1;">
                                <input type="file" id="h_img_input" accept="image/*" multiple>
                                📁 사진 선택
                            </label>
                            <label class="custom-file-upload" style="flex:1;">
                                <input type="file" id="h_folder_input" accept="image/*" webkitdirectory directory multiple>
                                📂 폴더 통째로
                            </label>
                        </div>
                        <div id="h_img_status" style="font-size:12px; color:#10b981; margin-bottom:10px; font-weight:bold;">현재 선택안됨</div>

                        <div class="magic-controls">
                            <select id="h_img_fmt" class="list-select">
                                <option value="webp">WebP 변환</option>
                                <option value="png">PNG 변환</option>
                                <option value="jpeg">JPG 변환</option>
                            </select>
                            <input type="number" id="h_img_q" placeholder="품질(1~100)" value="80" title="품질(WebP, JPG 전용)">
                        </div>
                        <div class="magic-controls">
                            <select id="h_img_scale" class="list-select">
                                <option value="1">1x (원본 크기)</option>
                                <option value="1.5">1.5x (약간 확대)</option>
                                <option value="2">2x (고화질행 뻥튀기)</option>
                            </select>
                            <button class="btn-action btn-save" id="btn_convert_go" style="flex:1;">변환/저장</button>
                        </div>
                        <div style="font-size:11px; color:#a1a1aa; margin-top:5px;">※ 변환 시 EXIF 등 모든 메타데이터는 무조건 삭제됩니다.</div>
                    </div>`;
                } else if (item.id === 'backup_tool') {
                    html += `
                    <div class="magic-sub-section">
                        <span class="magic-sub-section-title">► ${item.label}</span>
                        <div class="magic-controls">
                            <button class="btn-action btn-save" id="btn_backup_export" style="flex:1;">전체 백업 (다운로드)</button>
                            <button class="btn-action btn-delete" id="btn_backup_import" style="flex:1; background:#ca8a04;">복원 (불러오기)</button>
                        </div>
                        <input type="file" id="h_backup_file" accept=".json" style="display:none;">
                    </div>`;
                } else {
                    html += `
                    <div class="magic-sub-section">
                        <span class="magic-sub-section-title">► ${item.label}</span>
                        <div class="magic-controls">
                            <select id="sort-${item.id}" class="sort-select" title="정렬 기준">
                                <option value="time_desc">최신순</option><option value="time_asc">오래된</option><option value="name_asc">이름순</option>
                            </select>
                            <select id="sel-${item.id}" class="list-select"><option value="">-- 저장 목록 --</option></select>
                            <input type="text" id="title-${item.id}" placeholder="저장할 이름">
                            <button class="btn-action btn-save" data-id="${item.id}">저장</button>
                            <button class="btn-action btn-delete" data-id="${item.id}">삭제</button>
                        </div>
                        <textarea id="${item.id}_txt" placeholder="${item.label} 내용 (기본 프롬프트)을 입력하세요"></textarea>
                    `;

                    html += `<button class="btn-action btn-inject" data-target-id="${item.id}">🎯 웹페이지 활성화된 칸에 내용 쏘기</button>`;

                    if (item.id === 'keyword') {
                        html += `
                        <div style="margin-top:10px;">
                            <input type="text" id="keyword_quick_input" placeholder="🚀 빠른 키워드 추가 (단어 입력 후 Enter ⏎)" style="width:100%; padding:10px; background:#18181b; color:#fbbf24; border:1px solid #52525b; border-radius:4px; outline:none; box-sizing:border-box; margin-bottom:8px;">
                            <div id="keyword_tag_container" class="tag-container"></div>
                        </div>
                        `;
                    }
                    html += `</div>`;
                }
            });
            html += `</div>`;
        });

        html += `<button id="magic-btn-close-bottom" class="btn-close-bottom">닫기</button>`;
        sidebar.innerHTML = html;
        document.body.appendChild(sidebar);

        const keywordQuick = document.getElementById('keyword_quick_input');
        if (keywordQuick) {
            keywordQuick.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = this.value.trim();
                    if (val) {
                        val.split(' ').forEach(v => { if(v.trim()) addTagChip(v.trim()); });
                        this.value = '';
                    }
                }
            });
        }

        document.querySelectorAll('.btn-inject').forEach(btn => {
            btn.addEventListener('click', function() {
                const targetId = this.getAttribute('data-target-id');
                const textVal = document.getElementById(`${targetId}_txt`).value;
                const activeEl = lastActiveElement;

                if (!textVal) return alert('입력할 내용이 없습니다!');

                if (activeEl && (activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'INPUT')) {
                    injectToReactInput(activeEl, textVal);
                    showToast('성공적으로 입력되었습니다!');
                } else {
                    alert('입력 실패!\n\n웹페이지(왼쪽)에서 내용을 넣을 텍스트 입력칸을 마우스로 한 번 클릭해서 "커서가 깜빡이게" 한 다음 다시 이 버튼을 눌러주세요.');
                }
            });
        });

        const updateFileStatus = (files) => {
            const statusLabel = document.getElementById('h_img_status');
            const imgFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
            if(imgFiles.length > 0) {
                statusLabel.textContent = `📸 총 ${imgFiles.length}개의 이미지 선택됨`;
            } else {
                statusLabel.textContent = '현재 선택안됨 (이미지 파일이 아님)';
            }
            return imgFiles;
        };

        const fileInput = document.getElementById('h_img_input');
        const folderInput = document.getElementById('h_folder_input');

        if(fileInput) {
            fileInput.addEventListener('change', function(e) {
                selectedImageFiles = updateFileStatus(e.target.files);
                folderInput.value = '';
            });
        }
        if(folderInput) {
            folderInput.addEventListener('change', function(e) {
                selectedImageFiles = updateFileStatus(e.target.files);
                fileInput.value = '';
            });
        }

        const btnImgConvert = document.getElementById('btn_convert_go');
        if(btnImgConvert) {
            btnImgConvert.addEventListener('click', async () => {
                if(!selectedImageFiles || selectedImageFiles.length === 0) return alert('먼저 사진이나 폴더를 선택해주세요!');

                const fmt = document.getElementById('h_img_fmt').value;
                const quality = parseInt(document.getElementById('h_img_q').value) / 100 || 0.8;
                const scale = parseFloat(document.getElementById('h_img_scale').value) || 1;

                try {
                    const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });

                    showToast(`총 ${selectedImageFiles.length}개 깔끔하게 저장 시작!`);
                    btnImgConvert.disabled = true;
                    btnImgConvert.textContent = "저장 중...";

                    for(let i=0; i<selectedImageFiles.length; i++) {
                        const file = selectedImageFiles[i];
                        await new Promise((resolve) => {
                            const img = new Image();
                            img.onload = () => {
                                const canvas = document.createElement('canvas');
                                canvas.width = img.width * scale;
                                canvas.height = img.height * scale;
                                const ctx = canvas.getContext('2d');

                                ctx.imageSmoothingEnabled = true;
                                ctx.imageSmoothingQuality = 'high';

                                if (fmt === 'jpeg') {
                                    ctx.fillStyle = '#FFFFFF';
                                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                                }
                                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                                const mimeType = fmt === 'jpeg' ? 'image/jpeg' : (fmt === 'webp' ? 'image/webp' : 'image/png');
                                const exportQuality = (fmt === 'webp' || fmt === 'jpeg') ? quality : undefined;

                                canvas.toBlob(async (blob) => {
                                    try {
                                        const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                                        const ext = fmt === 'jpeg' ? 'jpg' : fmt;
                                        const newFileName = `${baseName}.${ext}`;

                                        const fileHandle = await dirHandle.getFileHandle(newFileName, { create: true });
                                        const writable = await fileHandle.createWritable({ keepExistingData: false });
                                        await writable.write(blob);
                                        await writable.close();
                                    } catch (e) {
                                        console.error("파일 저장 실패:", e);
                                    }
                                    resolve();
                                }, mimeType, exportQuality);
                            };
                            img.src = URL.createObjectURL(file);
                        });
                    }

                    btnImgConvert.disabled = false;
                    btnImgConvert.textContent = "변환/저장";
                    showToast('✨ 깔끔하게 직접 저장 완료! (EXIF 완전 삭제됨)');

                } catch (err) {
                    if (err.name !== 'AbortError') {
                        alert('저장 폴더 권한을 얻지 못했거나 오류가 발생했습니다.\n' + err.message);
                    }
                    btnImgConvert.disabled = false;
                    btnImgConvert.textContent = "변환/저장";
                }
            });
        }

        const btnExport = document.getElementById('btn_backup_export');
        const btnImport = document.getElementById('btn_backup_import');
        const fileImport = document.getElementById('h_backup_file');

        if(btnExport) {
            btnExport.addEventListener('click', () => {
                const dump = {};
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key.startsWith('wrtn_magic_v4_')) {
                        dump[key] = localStorage.getItem(key);
                    }
                }
                const blob = new Blob([JSON.stringify(dump, null, 2)], {type: 'application/json'});
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `CRACK_Prompt_Backup_${new Date().toISOString().slice(0,10)}.json`;
                a.click();
            });
        }

        if(btnImport && fileImport) {
            btnImport.addEventListener('click', () => fileImport.click());
            fileImport.addEventListener('change', function(e) {
                const file = e.target.files[0];
                if(!file) return;
                const reader = new FileReader();
                reader.onload = (evt) => {
                    try {
                        const data = JSON.parse(evt.target.result);
                        let count = 0;
                        for(const key in data) {
                            if(key.startsWith('wrtn_magic_v4_')) {
                                localStorage.setItem(key, data[key]);
                                count++;
                            }
                        }
                        alert(`${count}개의 데이터가 성공적으로 복원되었습니다!\n사이드바를 다시 열어주세요.`);
                        ALL_ITEMS.forEach(item => refreshList(item.id));
                    } catch(err) { alert('백업 파일 형식이 잘못되었습니다.'); }
                };
                reader.readAsText(file);
            });
        }

        const headers = document.querySelectorAll('.magic-accordion-header');
        headers.forEach(header => {
            header.addEventListener('click', function() {
                const targetId = this.getAttribute('data-target');
                const targetContent = document.getElementById(targetId);
                const isActive = this.classList.contains('active');

                document.querySelectorAll('.magic-accordion-content').forEach(c => c.style.display = 'none');
                headers.forEach(h => h.classList.remove('active'));

                if (!isActive) {
                    this.classList.add('active');
                    targetContent.style.display = 'block';
                }
            });
        });

        document.getElementById('magic-btn-close-icon').onclick = closeSidebar;
        document.getElementById('magic-btn-close-bottom').onclick = closeSidebar;

        ALL_ITEMS.forEach(item => {
            const selectEl = document.getElementById(`sel-${item.id}`);
            const titleEl = document.getElementById(`title-${item.id}`);
            const sortEl = document.getElementById(`sort-${item.id}`);
            const prefix = `wrtn_magic_v4_${item.id}_`;

            sortEl.addEventListener('change', () => { refreshList(item.id); });

            selectEl.addEventListener('change', (e) => {
                const title = e.target.value;
                if (title) {
                    const rawData = localStorage.getItem(prefix + title);
                    try {
                        const parsedData = JSON.parse(rawData);
                        titleEl.value = title;
                        document.getElementById(`${item.id}_txt`).value = parsedData.text || '';

                        if (item.id === 'keyword') {
                            const container = document.getElementById('keyword_tag_container');
                            container.innerHTML = '';
                            if (parsedData.tags && Array.isArray(parsedData.tags)) {
                                parsedData.tags.forEach(tag => addTagChip(tag));
                            }
                        }
                    } catch(err) { console.error("데이터 오류", err); }
                } else {
                    titleEl.value = '';
                    document.getElementById(`${item.id}_txt`).value = '';
                    if (item.id === 'keyword') document.getElementById('keyword_tag_container').innerHTML = '';
                }
            });

            document.querySelector(`.btn-save[data-id="${item.id}"]`).addEventListener('click', () => {
                const title = titleEl.value.trim();
                if (!title) return alert('저장할 이름을 입력해주세요!');

                if (localStorage.getItem(prefix + title) && !confirm(`'${title}' 항목을 덮어쓰시겠습니까?`)) return;

                const dataToSave = {
                    _timestamp: Date.now(),
                    text: document.getElementById(`${item.id}_txt`).value
                };

                if (item.id === 'keyword') {
                    const tags = [];
                    document.querySelectorAll('#keyword_tag_container .tag-chip').forEach(chip => {
                        tags.push(chip.getAttribute('data-val'));
                    });
                    dataToSave.tags = tags;
                }

                localStorage.setItem(prefix + title, JSON.stringify(dataToSave));
                refreshList(item.id);
                showToast(`'${title}' 저장 완료!`);
            });

            document.querySelector(`.btn-delete[data-id="${item.id}"]`).addEventListener('click', () => {
                const title = selectEl.value;
                if (!title) return alert('목록에서 삭제할 항목을 먼저 선택해주세요!');
                if (confirm(`정말 '${title}' 항목을 삭제하시겠습니까?`)) {
                    localStorage.removeItem(prefix + title);
                    titleEl.value = '';
                    selectEl.value = '';
                    document.getElementById(`${item.id}_txt`).value = '';
                    if (item.id === 'keyword') document.getElementById('keyword_tag_container').innerHTML = '';
                    refreshList(item.id);
                }
            });
        });
    }

    function refreshList(itemId) {
        const select = document.getElementById(`sel-${itemId}`);
        const sortMethod = document.getElementById(`sort-${itemId}`).value;
        const prefix = `wrtn_magic_v4_${itemId}_`;
        const currentValue = select.value;
        select.innerHTML = '<option value="">-- 저장 목록 --</option>';

        let items = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(prefix)) {
                const title = key.replace(prefix, '');
                let timestamp = 0;
                try { timestamp = JSON.parse(localStorage.getItem(key))._timestamp || 0; } catch(e) {}
                items.push({ title: title, timestamp: timestamp });
            }
        }

        if (sortMethod === 'time_desc') items.sort((a, b) => b.timestamp - a.timestamp);
        else if (sortMethod === 'time_asc') items.sort((a, b) => a.timestamp - b.timestamp);
        else if (sortMethod === 'name_asc') items.sort((a, b) => a.title.localeCompare(b.title));

        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item.title;
            option.textContent = item.title;
            select.appendChild(option);
        });

        if(currentValue && items.find(i => i.title === currentValue)) select.value = currentValue;
    }

    function createButton() {
        if (document.getElementById('magic-btn-forced')) return;

        const btn = document.createElement('div');
        btn.id = 'magic-btn-forced';
        btn.className = 'magic-btn-forced';
        btn.innerHTML = '✨';
        btn.onclick = () => {
            createSidebar();
            ALL_ITEMS.forEach(item => refreshList(item.id));
            document.getElementById('magic-sidebar').classList.add('open');
        };

        document.body.appendChild(btn);
    }

    function closeSidebar() {
        const sidebar = document.getElementById('magic-sidebar');
        if(sidebar) sidebar.classList.remove('open');
    }

    window.addEventListener('load', createButton);
    setInterval(createButton, 3000);
})();
window.onload = function(){
    let audios = document.querySelectorAll('audio')
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1000;
    canvas.height = 500;
    const{width: WIDTH, height: HEIGHT} = canvas;

    const playBtn = document.getElementById('play');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');
    const seek = document.getElementById('seek');
    const volume = document.getElementById('volume');
    const timeLabel = document.getElementById('time');
    const currentTrack = document.getElementById('now-playing');
    const playlist = document.getElementById('playlist');
    const volume_percentage = document.getElementById('volume-percentage');

    const context = new AudioContext();
    const gain = context.createGain();
    gain.connect(context.destination);

    let i = 0;
    let currentAudio = null;
    let currentAnalyser = null;
    let dataArray = null;
    let rafID = null;
    let dragging = false;

    const analysers = new Map();
    audios.forEach(((audio, n) => {
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        const source = context.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(gain);
        // analyser.connect(context.destination);
        analysers.set(audio, analyser);

        audio.addEventListener('play', () => {
            i = n;
            playBtn.textContent = '⏸';
            updatePlaylist();
            onPlay(audio);
        });

        audio.addEventListener('pause', () => {
            if (n === i) playBtn.textContent = '▶';
            onStop(audio);
        });

        audio.addEventListener('ended', () => {
            onStop(audio);
            selectTrack(i + 1);
        });

        audio.addEventListener('timeupdate', () => {
            if (n === i) updateTime();
        });

        audio.addEventListener('loadedmetadata', () => {
            if (n === i) updateTime();
        });

        const li = document.createElement('li');
        li.textContent = audio.dataset.title || audio.getAttribute('src')
        li.addEventListener('click', () => selectTrack(n));
        playlist.appendChild(li);
    }));

    function selectTrack(i, autoplay = true) {
        i = (i + audios.length) % audios.length;
        audios.forEach((a, n) => {
            if (n !== i) {
                a.pause();
                a.currentTime = 0;
            }
        });
        if (autoplay) audios[i].play().catch(() => {});
        updatePlaylist();
        updateTime();
    }

    playBtn.onclick = () => {
        const a = audios[i];
        a.paused ? a.play().catch(() => {}) : a.pause();
    };
    nextBtn.onclick = () => selectTrack(i + 1, !audios[i].paused);
    prevBtn.onclick = () => {
        if (audios[i].currentTime > 3) audios[i].currentTime = 0;
        else selectTrack(i - 1, !audios[i].paused);
    };

    seek.addEventListener('pointerdown', () => {
        dragging = true;
    });
    seek.addEventListener('pointerup', () => {
        dragging = false;
    });
    seek.addEventListener('input', () => {
        const a = audios[i];
        if (isFinite(a.duration)) a.currentTime = (seek.value / seek.max) * a.duration;
        seek.style.setProperty('--progress', (seek.value / seek.max) * 100 + '%');
    });
    volume.addEventListener('input', () => {
        gain.gain.value = parseFloat(volume.value);
        volume.style.setProperty('--fill', (volume.value / volume.max) * 100 + '%');
        volume_percentage.textContent = `${Math.round(volume.value * 100)}%`;
    });

    const fmt = s => isFinite(s)
        ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
        : '0:00';

    function updateTime() {
        const a = audios[i];
        timeLabel.textContent = `${fmt(a.currentTime)} / ${fmt(a.duration)}`;
        if (!dragging && isFinite(a.duration)) {
            seek.value = (a.currentTime / a.duration) * seek.max;
        }
        seek.style.setProperty('--progress', (seek.value / seek.max) * 100 + '%');
        localStorage.setItem('player', JSON.stringify({i, time: audios[i].currentTime}));
        // setItem allows key-values pairs to be saved in localStorage and JSON.stringify converts JavaScript text
        // into JSON string
    }

    function updatePlaylist() {
        if (audios[i].getAttribute('class') === 'original') {
            currentTrack.textContent = 'Our Original: ' + playlist.children[i].textContent;
        } else {
            currentTrack.textContent = 'Song: ' + playlist.children[i].textContent;
        }
        [...playlist.children].forEach((li, n) => {
            // li.style.fontWeight = n === i ? 'bold' : 'normal';
            li.classList.toggle('active', n === i);
        });
    }

    function onPlay(audio) {
        context.resume().then(r => {});
        currentAudio = audio;
        currentAnalyser = analysers.get(audio);
        dataArray = new Uint8Array(currentAnalyser.frequencyBinCount);
        audios.forEach(a => {if (a !== audio) a.pause();});
        if (rafID === null) renderFrame();
    }

    function onStop(audio) {
        if (audio !== currentAudio) return;
        cancelAnimationFrame(rafID);
        rafID = null;
        currentAnalyser = null;
        currentAudio = null;
        clearCanvas();
    }

    function clearCanvas() {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    function renderFrame() {
        rafID = requestAnimationFrame(renderFrame);
        if (!currentAnalyser) return;
        currentAnalyser.getByteFrequencyData(dataArray);
        clearCanvas();
        const usableBins = Math.floor(dataArray.length * 0.7);
        /*const bufferLength = dataArray.length;8*/
        const gap = 1;
        const barWidth = WIDTH / usableBins - gap;
        for (let i = 0; i < usableBins; i++) {
            const barHeight = (dataArray[i] / 255) * HEIGHT;
            const t = i / usableBins;
            // ctx.fillStyle = `rgba(${Math.min(255, dataArray[i] + 25 * t)}, ${250 * t}, 50, 0.25)`;
            const level = dataArray[i] / 255;
            ctx.fillStyle = `rgba(255, ${70 + 150 * level}, 0, ${0.6 + 0.4 * level})`;
            ctx.fillRect(i * (barWidth + gap), HEIGHT - barHeight, barWidth, barHeight);
    }

        /*let audio = document.getElementById('hammer-to-fall')*/
    /*let context = new AudioContext();
    let analyser = context.createAnalyser();

    let source = context.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(context.destination);

    let canvas = document.getElementById('canvas');
    canvas.width = 2300;
    canvas.height = 300;
    let ctx = canvas.getContext('2d');

    analyser.fftSize = 256;
    let bufferLength = analyser.frequencyBinCount;
    console.log(bufferLength);
    let dataArray = new Uint8Array(bufferLength);
    let WIDTH = canvas.width;
    let HEIGHT = canvas.height;
    let barWidth = (WIDTH / bufferLength) * 2.5;
    let barHeight;
    let x = 0;
    audio.addEventListener('play', () => context.resume())
    function renderFrame() {
        requestAnimationFrame(renderFrame);
        x= 0;
        analyser.getByteFrequencyData(dataArray);
        console.log(dataArray[5], dataArray[20])
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        for (let i = 0; i < bufferLength; i++) {
            barHeight = dataArray[i];
            let r = barHeight + (25 * (i / bufferLength));
            let g = 250 * (i / bufferLength);
            let b = 50;

            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(x, HEIGHT - barHeight, barWidth, barHeight);
            x += barWidth + 1;
        }*/
    }
    /*renderFrame()*/
    try {
        const saved = JSON.parse(localStorage.getItem('player'));
        // JSON.parse converts JSON text into JavaScript value
        if (saved && audios[saved.i]) {
            i = saved.i;
            audios[i].currentTime = saved.time;
        }
    } catch (e) {}
    gain.gain.value = parseFloat(volume.value);
    volume.style.setProperty('--fill', (volume.value / volume.max) * 100 + '%');
    clearCanvas();
    updatePlaylist();
    updateTime();
};
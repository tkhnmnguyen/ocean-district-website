window.onload = function(){
    let audios = document.querySelectorAll('audio')
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1000;
    canvas.height = 500;
    const{width: WIDTH, height: HEIGHT} = canvas;
    const context = new AudioContext();
    let currentAudio = null;
    let currentAnalyser = null;
    let dataArray = null;
    let rafID = null;

    const analysers = new Map();
    audios.forEach(audio => {
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        const source = context.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(context.destination);
        analysers.set(audio, analyser);
        audio.addEventListener('play', () => onPlay(audio));
        audio.addEventListener('pause', () => onStop(audio));
        audio.addEventListener('ended', () => onStop(audio));
    })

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
            ctx.fillStyle = `rgb(${Math.min(255, dataArray[i] + 25 * t)}, ${250 * t}, 50)`;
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
    clearCanvas();
};
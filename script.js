const apiKey = "c13caaf90c96f983b908725d86813bf7";

function buscarClima() {
    const cidade = document.getElementById("cidade").value;
    const resultado = document.getElementById("resultado");

    if (!cidade) {
        resultado.innerHTML = "Digite o nome de uma cidade.";
        return;
    }

    resultado.innerHTML = `<div class="loader"></div>`;

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${apiKey}&units=metric&lang=pt_br`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (data.cod === 200) {

                const temp = Math.round(data.main.temp);
                const sensacao = Math.round(data.main.feels_like);

                const descricao = data.weather[0].description;
                const icone = data.weather[0].icon;
                const cidadeNome = data.name;

                const iconeUrl = `https://openweathermap.org/img/wn/${icone}@2x.png`;

                mudarFundo(descricao);

                resultado.innerHTML = `
                    <h2>${cidadeNome}</h2>
                    <img src="${iconeUrl}" alt="Ícone do clima">

                    <p class="temp-principal">${temp}°C</p>
                    <p>${descricao}</p>

                    <div class="cards">
                        <div class="card">
                            <p>🌡️ Sensação</p>
                            <strong>${sensacao}°C</strong>
                        </div>
                    </div>
                `;

                localStorage.setItem("ultimaCidade", cidadeNome);

                buscarPrevisao(cidadeNome);

            } else {
                resultado.innerHTML = "Cidade não encontrada.";
            }
        })
        .catch(() => {
            resultado.innerHTML = "Erro ao buscar dados.";
        });
}

function buscarPrevisao(cidade) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${cidade}&appid=${apiKey}&units=metric&lang=pt_br`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            const previsoes = data.list;

            let dias = {};

            previsoes.forEach(item => {
                const dataObj = new Date(item.dt * 1000);
                const dataDia = dataObj.toLocaleDateString("pt-BR");

                if (!dias[dataDia]) {
                    dias[dataDia] = {
                        min: item.main.temp,
                        max: item.main.temp,
                        icone: item.weather[0].icon,
                        dataObj: dataObj
                    };
                } else {
                    dias[dataDia].min = Math.min(dias[dataDia].min, item.main.temp);
                    dias[dataDia].max = Math.max(dias[dataDia].max, item.main.temp);
                }
            });

            let html = `<div class="previsao">`;

            Object.values(dias).slice(0, 5).forEach(info => {
                const dataFormatada = info.dataObj.toLocaleDateString("pt-BR", {
                    weekday: "short",
                    day: "numeric"
                });

                html += `
                    <div class="card-previsao">
                        <p>${dataFormatada}</p>
                        <img src="https://openweathermap.org/img/wn/${info.icone}.png">
                        <p>🔻 ${Math.round(info.min)}°C</p>
                        <p>🔺 ${Math.round(info.max)}°C</p>
                    </div>
                `;
            });

            html += `</div>`;

            document.getElementById("resultado").innerHTML += html;
        });
}

function teclaEnter(event) {
    if (event.key === "Enter") {
        buscarClima();
    }
}

window.onload = function () {
    const ultimaCidade = localStorage.getItem("ultimaCidade");

    if (ultimaCidade) {
        document.getElementById("cidade").value = ultimaCidade;
        buscarClima();
    }
};

function buscarPorLocalizacao() {
    const resultado = document.getElementById("resultado");

    resultado.innerHTML = `<div class="loader"></div>`;

    navigator.geolocation.getCurrentPosition(posicao => {
        const lat = posicao.coords.latitude;
        const lon = posicao.coords.longitude;

        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`;

        fetch(url)
            .then(res => res.json())
            .then(data => {

                const temp = Math.round(data.main.temp);
                const sensacao = Math.round(data.main.feels_like);

                const descricao = data.weather[0].description;
                const icone = data.weather[0].icon;
                const cidadeNome = data.name;

                const iconeUrl = `https://openweathermap.org/img/wn/${icone}@2x.png`;

                mudarFundo(descricao);

                resultado.innerHTML = `
                    <h2>${cidadeNome}</h2>
                    <img src="${iconeUrl}" alt="Ícone do clima">

                    <p class="temp-principal">${temp}°C</p>
                    <p>${descricao}</p>

                    <div class="cards">
                        <div class="card">
                            <p>🌡️ Sensação</p>
                            <strong>${sensacao}°C</strong>
                        </div>
                    </div>
                `;

                buscarPrevisao(cidadeNome);
            });
    }, () => {
        resultado.innerHTML = "Não foi possível obter sua localização.";
    });
}

function mudarFundo(clima) {
    const body = document.body;

    if (clima.includes("chuva")) {
        body.style.background = "linear-gradient(to right, #4e54c8, #8f94fb)";
    } 
    else if (clima.includes("nuvens")) {
        body.style.background = "linear-gradient(to right, #bdc3c7, #2c3e50)";
    } 
    else if (clima.includes("céu limpo")) {
        body.style.background = "linear-gradient(to right, #fceabb, #f8b500)";
    } 
    else {
        body.style.background = "linear-gradient(to right, #74ebd5, #acb6e5)";
    }
}
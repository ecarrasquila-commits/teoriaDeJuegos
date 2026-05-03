window.onload = generarMatriz;

function generarMatriz() {
    const r = parseInt(document.getElementById('rows').value);
    const c = parseInt(document.getElementById('cols').value);

    let html = `<table><tr><th></th>`;
    for (let j = 1; j <= c; j++) html += `<th>B${j}</th>`;
    html += `</tr>`;

    for (let i = 1; i <= r; i++) {
        html += `<tr><th>A${i}</th>`;
        for (let j = 1; j <= c; j++) {
            html += `<td><input type="number" class="val" id="v_${i}_${j}" value="0"></td>`;
        }
        html += `</tr>`;
    }
    html += `</table>`;

    document.getElementById('tabla-container').innerHTML = html;
    document.getElementById('pantalla-procedimiento').innerHTML = "";
}

function iniciarResolucion() {
    const r = parseInt(document.getElementById('rows').value);
    const c = parseInt(document.getElementById('cols').value);

    let matriz = [];
    let nFilas = [];
    let nCols  = [];

    for (let i = 1; i <= r; i++) {
        let fila = [];
        for (let j = 1; j <= c; j++) {
            fila.push(parseFloat(document.getElementById(`v_${i}_${j}`).value) || 0);
        }
        matriz.push(fila);
        nFilas.push(`A${i}`);
    }
    for (let j = 1; j <= c; j++) nCols.push(`B${j}`);

    const pantalla = document.getElementById('pantalla-procedimiento');
    pantalla.innerHTML = "<h3 style='margin-top:30px;'>Hoja de Procedimiento:</h3>";

    // --- PASO 1: DOMINANCIA ---
    if (r > 2 || c > 2) {
        let logDom = "";
        let cambio  = true;

        while (cambio && (matriz.length > 2 || matriz[0].length > 2)) {
            cambio = false;

            // Comparar filas: eliminar la dominada
            for (let i = 0; i < matriz.length; i++) {
                for (let k = 0; k < matriz.length; k++) {
                    if (i !== k) {
                        let dominada = matriz[i].every((v, idx) => v <= matriz[k][idx]);
                        if (dominada) {
                            logDom += `<li><b>Eliminar fila ${nFilas[i]}:</b><br>`;
                            logDom += `Comparando ${nFilas[k]} [${matriz[k].join(",")}] vs ${nFilas[i]} [${matriz[i].join(",")}]<br>`;
                            logDom += `👉 <i>${nFilas[k]} domina a ${nFilas[i]}</i>. Se borra ${nFilas[i]}.</li><br>`;
                            matriz.splice(i, 1);
                            nFilas.splice(i, 1);
                            cambio = true;
                            break;
                        }
                    }
                }
                if (cambio) break;
            }
            if (cambio) continue;

            // Comparar columnas: eliminar la dominante (peor para B)
            for (let j = 0; j < matriz[0].length; j++) {
                for (let k = 0; k < matriz[0].length; k++) {
                    if (j !== k) {
                        let colJ = matriz.map(f => f[j]);
                        let colK = matriz.map(f => f[k]);
                        let dominadaPorB = colJ.every((v, idx) => v >= colK[idx]);
                        if (dominadaPorB) {
                            logDom += `<li><b>Eliminar columna ${nCols[j]}:</b><br>`;
                            logDom += `Comparando ${nCols[j]} [${colJ.join(",")}] vs ${nCols[k]} [${colK.join(",")}]<br>`;
                            logDom += `👉 <i>${nCols[j]} es dominante (peor para B)</i>. Se borra ${nCols[j]}.</li><br>`;
                            matriz.forEach(f => f.splice(j, 1));
                            nCols.splice(j, 1);
                            cambio = true;
                            break;
                        }
                    }
                }
                if (cambio) break;
            }
        }

        pantalla.innerHTML += `
            <div class="proc-step">
                <span class="badge badge-blue">PASO 1</span>
                <b>Reducción de Matriz (Enfrentamientos):</b>
                <ul>${logDom || "<li>No se encontraron reducciones automáticas.</li>"}</ul>
            </div>`;
    }

    // --- PASO 2: PUNTO DE SILLA ---
    const minFilas = matriz.map(f => Math.min(...f));
    const maximin  = Math.max(...minFilas);
    const maxCols  = matriz[0].map((_, j) => Math.max(...matriz.map(f => f[j])));
    const minimax  = Math.min(...maxCols);

    let htmlPunto = `
        <div class="proc-step">
            <span class="badge badge-blue">PASO 2</span>
            <b>Búsqueda de Punto de Silla:</b><br>
            • Mínimos de filas: [${minFilas.join(", ")}] → Maximin = <b>${maximin}</b><br>
            • Máximos de columnas: [${maxCols.join(", ")}] → Minimax = <b>${minimax}</b><br>`;

    if (maximin === minimax) {
        htmlPunto += `
            <div class="math-box">Como Maximin (${maximin}) = Minimax (${minimax}), hay EQUILIBRIO PURO.</div>
            <b class="res-highlight">Resultado:</b> El juego es estable. Valor = ${maximin}.
        </div>`;
        pantalla.innerHTML += htmlPunto;
        return;
    }

    htmlPunto += `Como no coinciden, el juego es inestable. Procedemos al cálculo de probabilidades.</div>`;
    pantalla.innerHTML += htmlPunto;

    // --- PASO 3: MÉTODO DE DIFERENCIAS (2x2) ---
    if (matriz.length === 2 && matriz[0].length === 2) {
        const a = matriz[0][0], b = matriz[0][1];
        const c = matriz[1][0], d = matriz[1][1];

        const dA1  = Math.abs(a - b);
        const dA2  = Math.abs(c - d);
        const sumA = dA1 + dA2;

        const dB1  = Math.abs(a - c);
        const dB2  = Math.abs(b - d);
        const sumB = dB1 + dB2;

        const valorJuego = (a * d - b * c) / ((a + d) - (b + c));

        let htmlMixta = `
            <div class="proc-step">
                <span class="badge badge-green">PASO 3</span>
                <b>Método de Diferencias (Diferencia y Cruce):</b><br>

                <b>A. Diferencias del Jugador A (Invertidas):</b>
                <div class="math-box">
                    Fila 1: |${a} - ${b}| = ${dA1}<br>
                    Fila 2: |${c} - ${d}| = ${dA2}<br>
                    Suma Total: ${sumA}
                </div>
                <i>Cruce:</i> El valor de Fila 2 (${dA2}) se usa para ${nFilas[0]}.<br>
                • ${nFilas[0]}: (${dA2} / ${sumA}) × 100 = <b class="res-highlight">${((dA2 / sumA) * 100).toFixed(1)}%</b><br>
                • ${nFilas[1]}: (${dA1} / ${sumA}) × 100 = <b class="res-highlight">${((dA1 / sumA) * 100).toFixed(1)}%</b><br><br>

                <b>B. Diferencias del Jugador B:</b>
                <div class="math-box">
                    Col 1: |${a} - ${c}| = ${dB1}<br>
                    Col 2: |${b} - ${d}| = ${dB2}<br>
                    Suma Total: ${sumB}
                </div>
                • ${nCols[0]}: (${dB2} / ${sumB}) × 100 = <b class="res-highlight">${((dB2 / sumB) * 100).toFixed(1)}%</b><br>
                • ${nCols[1]}: (${dB1} / ${sumB}) × 100 = <b class="res-highlight">${((dB1 / sumB) * 100).toFixed(1)}%</b><br>
                <hr>
                <b>Valor esperado del juego:</b> ${valorJuego.toFixed(2)}
            </div>`;

        pantalla.innerHTML += htmlMixta;

    } else {
        pantalla.innerHTML += `
            <div class="proc-step" style="border-color: #dc3545;">
                <b>Error:</b> Tras la dominancia, la matriz es de ${matriz.length}x${matriz[0].length}. No se pudo reducir a 2x2.
            </div>`;
    }
}
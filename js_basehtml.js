
function poblarCampoPorTipo(elemento, valorActual, tipoFiltro, dataArray) {
    if (elemento.tagName === 'SELECT') {
        elemento.innerHTML = '';

        let valorActualEstaEnOpciones = false;
        dataArray.forEach((e, index) => { // Añadimos 'index' para saber qué elemento es
            

            if (e[2] === tipoFiltro) { // Aquí es donde ocurría el error si 'e' era null
                const option = new Option(e[1], e[1]);
                elemento.appendChild(option);
                if (e[1] === valorActual) {
                    valorActualEstaEnOpciones = true;
                }
            }
        });

        if (!valorActualEstaEnOpciones && valorActual) {
            const option = new Option(valorActual, valorActual);
            elemento.appendChild(option);
            elemento.value = valorActual;
        } else {
            elemento.value = valorActual || "";
        }

    } else if (elemento.tagName === 'INPUT' && elemento.getAttribute('list')) {
        const datalistId = elemento.getAttribute('list');
        const datalist = document.getElementById(datalistId);
        if (datalist) {
            datalist.innerHTML = '';
            let existeEnDatalist = false;

            dataArray.forEach((e, index) => { 

                if (e[2] === tipoFiltro) { 
                    const option = document.createElement('option');
                    option.value = e[1];
                    if (e[1] === valorActual) existeEnDatalist = true;
                    datalist.appendChild(option);
                }
            });
            if (!existeEnDatalist && valorActual) {
                const option = document.createElement('option');
                option.value = valorActual;
                datalist.appendChild(option);
            }
            elemento.value = valorActual || '';
        }
    }
}

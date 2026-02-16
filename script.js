const form = document.getElementById("form");
const inputan = document.getElementById('inputan');
const tambah = form.querySelector('button');
const prioritySelect = document.getElementById("priority");
const containerAllTask = document.getElementById('containerAllTask');
const completedTask = document.getElementById("completedTask");
const uncompletedTask = document.getElementById("uncompletedTask");
const containerUncompleted = document.getElementById('containerUncompleted');
const containerCompleted = document.getElementById('containerCompleted');

let dataTask = JSON.parse(localStorage.getItem('daftartugas')) || [];

tambah.disabled = true;

inputan.addEventListener('input',function(e){
    if(e.target.value == ''){
        tambah.disabled = true;
    }else{
        tambah.disabled = false;
    }
});

form.addEventListener('submit', function(event) {
    event.preventDefault();
    const taskText = inputan.value.trim();
    const priority = prioritySelect.value;

    const taskSama = dataTask.find(t => t.namaTask.toLowerCase() == taskText.toLowerCase());
    const prioritySama = dataTask.find(t => t.priority == priority);

    if (taskText === "" || priority === "") {
        alert("Please enter a task or select a priority.");
        return;
    }else if(taskSama && prioritySama){
        alert('tugas sama');
        return;
    }

    dataTask.push({
        id: Date.now(),
        namaTask: taskText,
        priority: priority,
        status: 'uncompleted',
        edit: false
    })
    localStorage.setItem('daftartugas',JSON.stringify(dataTask));
    
    renderTasks(dataTask);
    inputan.value = "";
    prioritySelect.value = "";
});

function renderTasks(data = dataTask) {
    uncompletedTask.innerHTML = '';
    completedTask.innerHTML = '';

    const kosongDiv = document.createElement('div');
    kosongDiv.classList.add('kosong');
    kosongDiv.innerHTML = '<p>Tidak ada tugas</p>';

    if(data.length == 0){
        
        containerCompleted.style.display='none';
        containerUncompleted.style.display='none';
        containerAllTask.appendChild(kosongDiv);
        return;
    }else{
        containerCompleted.style.display='block';
        containerUncompleted.style.display='block';
    }

    data.forEach(e => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.id = e.id;

        if(e.edit == true){
            const inputEdit = document.createElement('input');
            inputEdit.type = 'text';
            inputEdit.value = e.namaTask;
            inputEdit.classList.add('inputEdit');
            card.appendChild(inputEdit);

            const selectEdit = document.createElement('select');
            selectEdit.name = 'priority';
            selectEdit.id = 'priority';
            const optionLow = document.createElement('option');
            optionLow.value = 'low';
            optionLow.textContent = 'Low';
            optionLow.dataset.priority = 'low';
            const optionMedium = document.createElement('option');
            optionMedium.value = 'medium';
            optionMedium.textContent = 'Medium';
            optionMedium.dataset.priority = 'medium';
            const optionHigh = document.createElement('option');
            optionHigh.value = 'high';
            optionHigh.textContent = 'High';
            optionHigh.dataset.priority = 'high';
            selectEdit.appendChild(optionLow);
            selectEdit.appendChild(optionMedium);
            selectEdit.appendChild(optionHigh);
            selectEdit.value = e.priority;
            card.appendChild(selectEdit);
        }else{
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.dataset.aksi = 'cek';
        check.checked = e.status == 'completed' ? true : false;
        card.appendChild(check);

        const p = document.createElement('p');
        p.textContent = e.namaTask;
        p.classList.add('tugas');
        if(e.status == 'completed'){
            p.style.textDecoration = 'line-through';
        }
        card.appendChild(p);
        const prio = document.createElement('p');
        prio.classList.add('prio');
        prio.dataset.priority = e.priority;
        prio.innerHTML = `Priorty : ${e.priority}`;
        card.appendChild(prio);
        }
        
        
        if(e.status == 'uncompleted'){
            const bEdit = document.createElement('button');
            bEdit.classList.add('editBtn');
            bEdit.dataset.aksi = e.edit ? 'save' : 'edit';
            bEdit.textContent = e.edit ? 'Save' : 'Edit';
            card.appendChild(bEdit);
        }
        

        const bDel = document.createElement('button');
        bDel.classList.add('deleteBtn');
        bDel.textContent = 'Delete';
        bDel.dataset.aksi = 'del';
        card.appendChild(bDel);

        if(e.status == 'uncompleted'){
            uncompletedTask.appendChild(card);
        }else{
            completedTask.appendChild(card);
        }

    });

    const kosong = data.find(t => t.status == 'uncompleted') == undefined;
    const kosong2 = data.find(t => t.status == 'completed') == undefined;
    if(kosong){
        uncompletedTask.appendChild(kosongDiv);
    }
    if(kosong2){
        completedTask.appendChild(kosongDiv);
    }

}

containerAllTask.addEventListener('click',function(event){
    const cardDiv = event.target.closest('.card');
    if(!cardDiv) return;

    const id = Number(cardDiv.dataset.id);
    const aksi = event.target.dataset.aksi;
    const data = dataTask;
    const tugas = data.find(t => t.id == id);
    

    if(aksi == 'del'){
        // data = data.filter(t => t !== tugas);
        data.splice(data.indexOf(tugas),1);
    }else if(aksi == 'cek'){
        tugas.status = event.target.checked ? 'completed' : 'uncompleted';
    }else if(aksi == 'edit'){
        tugas.edit = !tugas.edit;
    }else if(aksi == 'save'){
        const inputEdit = cardDiv.querySelector('.inputEdit');
        const selectEdit = cardDiv.querySelector('select');
        const newTaskName = inputEdit.value.trim();
        const newPriority = selectEdit.value;
        if(newTaskName === '' || newPriority === ''){
            alert('Task name and priority cannot be empty.');
            return;
        }
        tugas.namaTask = newTaskName;
        tugas.priority = newPriority;
        tugas.edit = false;
    }

    const inputEdit = cardDiv.querySelector('.inputEdit');
    const selectEdit = cardDiv.querySelector('select');
    if(event.target == inputEdit || event.target == selectEdit){
        return;
    }

    event.stopPropagation();

    renderTasks(data);
    localStorage.setItem('daftartugas',JSON.stringify(dataTask));
});

// search
const searchInput = document.querySelector('#search input');
searchInput.addEventListener('input', function() {
    const searchTugas = searchInput.value.toLowerCase();
    const filteredTasks = dataTask.filter(task => task.namaTask.toLowerCase().includes(searchTugas));
    if(searchTugas == ''){
        renderTasks();
        return;
    }else if(containerAllTask.querySelector('.kosong') != null) {
        containerAllTask.querySelector('.kosong').remove();
    }
    renderTasks(filteredTasks);
});

// filter
const contain = document.querySelector('#container');
const filterSelect = document.getElementById('filter');
const imgFilter = filterSelect.querySelector('img');
console.log(filterSelect);

contain.addEventListener('click', function(e) {
    let filteredTasks = dataTask;
    const pilihan = e.target.dataset.sortir;

    if(e.target == filterSelect || e.target === imgFilter) {
    
    const ul = document.querySelector('#search ul');
    ul.style.display = ul.style.display === 'block' ? 'none' : 'block'; 

    return;
    }else if(e.target.tagName === 'LI' && e.target.dataset.sortir){
        if(containerAllTask.querySelector('.kosong') != null) {
        containerAllTask.querySelector('.kosong').remove();
        }

        if(pilihan === 'all'){
            renderTasks();
            return;
        }
        if (pilihan === 'high') {
        filteredTasks = dataTask.filter(task => task.priority === 'high');
        } else if (pilihan === 'medium') {
        filteredTasks = dataTask.filter(task => task.priority === 'medium');
        } else if (pilihan === 'low') {
        filteredTasks = dataTask.filter(task => task.priority === 'low');
        }   else if (pilihan === 'all') {
        filteredTasks = dataTask;
        }
        
        renderTasks(filteredTasks);
    }

});

window.onload = function() {
    renderTasks();
}

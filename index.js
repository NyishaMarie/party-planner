const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "/2605-ftb-ct-web-pt-nyisha"; // Make sure to change this!
const API = BASE + COHORT;
// state

let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

// API All parties

async function getParties() {
    try {
        const response = await fetch(API + "/events/");
        const result = await response.json();
        parties = result.data;
        render();
    } catch (e) {
        console.error(e);
    }
}

// API single party

async function getParty(id) {
    try {
        const response = await fetch(API + "/events/" + id);
        const result = await response.json();
        console.log(result);
        selectedParty = result.data;
        render();
    } catch (e) {
        console.error(e);
        
    }
}

// API All rsvps

async function getRsvps() {
    try {
        const response = await fetch(API + "/rsvps");
        const result = await response.json();
        rsvps = result.data;
        render();
    } catch (e) {
        console.error(e);
    }
}

// API All guests

async function getGuests() {
    try {
        const response = await fetch(API + "/guests");
        const result = await response.json();
        guests = result.data;
        render();
    } catch (e) {
        console.error(e);
    }
}

// adds a party via the API

async function addParty(party) {
    try { 
        await fetch(API+"/events/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(party),
        });
        await getParties();
    }catch (e) {
        console.error(e);
    }
}

// deletes a party

async function deleteParty(id) {
    try {
        await fetch(API +"/events/" + id, {
            method: "DELETE",
        });
        selectedParty = undefined;
        await getParties();
    } catch (e) {
        console.error(e);
    }
}

//

function GuestList() {
    const $ul = document.createElement("ul");
    const guestsAtParty = guests.filter((guest)=>
        rsvps.find((rsvp)=>rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id));

    const $guests = guestsAtParty.map((guest)=> {
        const $guest = document.createElement("li");
        $guest.textContent = guest.name;
        return $guest;
    });
    $ul.replaceChildren(...$guests);
    return $ul;
}

// list of all name of parties

function PartyList() {
    const $ul = document.createElement("ul");
    $ul.classList.add("parties");

    const $parties = parties.map(PartyListItem);
    $ul.replaceChildren(...$parties);

    return $ul;
}
// more details when party is clicked

function PartyListItem(party){
    const $li = document.createElement("li");
    if(party.id === selectedParty?.id) {
        $li.classList.add("selected");
    }

    $li.innerHTML = `
        <a href="#selected">${party.name}</a>
    `;
    $li.addEventListener("click", ()=> getParty(party.id));
    return $li;
}


// form to add users information

function NewPartyForm() {
    const $form = document.createElement("form");
    $form.innerHTML = `
    <label>
        Name
        <input name="name" required/>
    </label>
    <label>
        Description
        <input name="description" required/>
    </label>
    <label>
        Date
        <input name="date" required/>
    </label>
    <label>
        Location
        <input name="location" required/>
    </label>
    <button>Add Party</button>
    `;

    $form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData($form);
        addParty({
            name: data.get("name"),
            description: data.get("description"), 
            location: data.get("location"),
        });
    });
    return $form;
}


// detailed info about selected party

function SelectedParty() {
    if(!selectedParty) {
        const $p = document.createElement("p");
        $p.textContent = "Please select a party to learn more.";
        return $p;
    }

    const $party = document.createElement("section");
    $party.innerHTML = `
        <h3>${selectedParty.name} #${selectedParty.id}</h3>
        <time datetime="${selectedParty.date}">
            ${selectedParty.date.slice(0,10)}
        </time>
        <address>${selectedParty.location}</address>
        <p>${selectedParty.description}</p>
        <GuestList></GuestList>
        <button>Delete Party</button>
        `;

        $party.querySelector("GuestList").replaceWith(GuestList());

        const $delete = $party.querySelector("button");
        $delete.addEventListener("click", () => deleteParty(selectedParty.id));
        return $party;
}

//Render

function render() {
    const $app = document.querySelector("#app");
    $app.innerHTML = `
    <h1>Party Planner</h1>
    <main>
    <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
        <h3>Add a New Party</h3>
        <NewPartyForm></NewPartyForm>
    </section>
    <section id = "selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
    </section>
    </main>
    `;

    $app.querySelector("PartyList").replaceWith(PartyList());
    $app.querySelector("SelectedParty").replaceWith(SelectedParty());
    $app.querySelector("NewPartyForm").replaceWith(NewPartyForm());
}

async function init() {
    await getParties();
    await getRsvps();
    await getGuests();
    render();
}

init();
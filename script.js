const teamsUrl = 'https://api.codetabs.com/v1/proxy?quest=https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams';

const teamSelectorContainer = document.getElementById('team-selector');
const rosterContainer = document.getElementById('roster-container');
const filterContainer = document.getElementById('filter-container');
const filterButtons = document.querySelectorAll('.filter-btn')
const searchInput = document.getElementById('player-search');

let currentTeamRoster = [];

//Load team Logos
async function loadTeamLogo() {
    try{
        const response = await fetch(teamsUrl);
        const data = await response.json();

        const teamArray = data.sports[0].leagues[0].teams;

        teamArray.forEach((item) => {
            const team = item.team;
            
            const img = document.createElement('img');
            img.src = team.logos[0].href;
            img.alt = team.displayName;
            img.className = 'team-logo';
            img.dataset.teamId = team.id;

            img.addEventListener('click', () => {
                console.log(`You clicked the ${team.displayName}! Their ID is: ${team.id}`);

                loadTeamRoster(team.id)
            });
            teamSelectorContainer.appendChild(img)
        })

    } catch(error){
        console.error("Failed to load team logos: ", error);
        teamSelectorContainer.innerHTML = "<p>Failed to load teams. </p>";
    }
}

loadTeamLogo();

//Load Roster
async function loadTeamRoster(teamId) {
    rosterContainer.innerHTML = "<h3>Loading roster...</h3>"

    const rosterUrl = `https://api.codetabs.com/v1/proxy?quest=https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/${teamId}/roster`;
    
    try{
        const response = await fetch(rosterUrl);
        const data = await response.json();

        currentTeamRoster = data.athletes.flatMap(group => group.items);

        filterContainer.style.display = 'flex';

        filterButtons.forEach(btn => btn.classList.remove('active'));
        if(filterButtons[0]) filterButtons[0].classList.add('active');

        if(searchInput) searchInput.value = '';
        renderPlayers(currentTeamRoster);

    } catch(error){
        console.error("Failed to load roster: ", error);
        rosterContainer.innerHTML ="<p>Failed to load the team roster. Please try again.</p>"
    }
}

// Render Cards

function renderPlayers(playersArray){
    rosterContainer.innerHTML = '';

    if(playersArray.length === 0 ){
        rosterContainer.innerHTML = '<p style="text-align: center; width: 100%; color: #666;">No players found. </p>';
        return;
    }

playersArray.forEach((player) => {
    const card = document.createElement('div');
    card.className = 'player-card';

    const headshotUrl = player.headshot ? player.headshot.href : 'https://a.espncdn.com/combiner/i?img=/i/headshots/nophoto.png';
    const jerseyNum = player.jersey || 'N/A';
    const height = player.displayHeight || '--';
    const weight = player.displayWeight || '--';
    const age = player.age || '--';
    const experience = player.experience ? player.experience.years : '0';
    const college = player.college ? player.college.name : 'N/A';
    const status = player.status && player.status.type === 'active' ? "ACTIVE" : "INACTIVE";

    // NEW: Split the name so we can stack the first and last name!
    const nameParts = player.fullName.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ');

    card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
            <div style="display: flex; gap: 10px; align-items: center;">
                <span style="font-weight: 800; font-size: 1.5rem; color: #111;">#${jerseyNum}</span>
                <div style="line-height: 1.1;">
                    <div style="font-size: 0.7rem; font-weight: 700; color: #666; text-transform: uppercase;">${firstName}</div>
                    <div style="font-size: 1rem; font-weight: 800; color: #111; text-transform: uppercase;">${lastName}</div>
                </div>
            </div>
            <div style="text-align: right;">
                <span style="color: #28a745; font-size: 0.65rem; font-weight: bold; background: #e8f5e9; padding: 3px 8px; border-radius: 4px; display: inline-block; margin-bottom: 2px;">${status}</span>
                <div style="font-weight: 800; font-size: 0.9rem; color: #333;">${player.position.abbreviation}</div>
            </div>
        </div>

        <div style="display: flex; gap: 15px; margin-bottom: 15px; align-items: center;">
            <img src="${headshotUrl}" alt="${player.fullName}" style="width: 75px; height: 75px; border-radius: 8px; object-fit: cover; background: #f4f5f7;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 0.75rem; color: #555; width: 100%;">
                <div><strong>${height}</strong> | ${weight}</div>
                <div>Age <strong>${age}</strong></div>
                <div>College <strong>${college}</strong></div>
                <div>Experience <strong>${experience === '0' ? 'Rookie' : experience + ' Yr'}</strong></div>
            </div>
        </div>

        <div style="display: flex; justify-content: space-between; border-top: 1px solid #eee; padding-top: 12px;">
            <button style="flex: 1; background: white; border: 1px solid #ddd; padding: 6px; margin: 0 4px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; color: #555; cursor: pointer; transition: 0.2s;">View Profile</button>
            <button style="flex: 1; background: white; border: 1px solid #ddd; padding: 6px; margin: 0 4px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; color: #555; cursor: pointer; transition: 0.2s;">Stats</button>
            <button style="flex: 1; background: white; border: 1px solid #ddd; padding: 6px; margin: 0 4px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; color: #555; cursor: pointer; transition: 0.2s;">Edit</button>
        </div>
    `;
    
    rosterContainer.appendChild(card);
});
}

//Filter Tab Logic

function filterPlayers(category) {
    if(category === "All"){
        renderPlayers(currentTeamRoster);
        return;
    }

    const offense = ['QB', 'RB', 'FB', 'WR', 'TE', 'C', 'G', 'T', 'OT', 'OG', 'OL'];
    const defense = ['DT', 'DE', 'NT', 'LB', 'ILB', 'OLB', 'CB', 'S', 'FS', 'SS', 'DB'];
    const special = ['PK', 'P', 'LS', 'K'];

    const filteredRoster = currentTeamRoster.filter(player => {
        const pos = player.position.abbreviation;
        if(category === 'Offense') return offense.includes(pos);
        if(category === 'Defense') return defense.includes(pos);
        if(category === 'Special Teams') return special.includes(pos);
        return false;
    });

    if(searchInput) searchInput.value ="";

    renderPlayers(filteredRoster);
}

filterButtons.forEach(button => {
    button.addEventListener('click', (event) => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        const category = event.target.dataset.filter;
        filterPlayers(category);
    });
});

if(searchInput) {
    searchInput.addEventListener('input', (event) => {
        const searchTerm = event.target.value.toLowerCase();

        const searchedPlayers = currentTeamRoster.filter(player => {
            return player.fullName.toLowerCase().includes(searchTerm);
        });
        filterButtons.forEach(btn => btn.classList.remove('active'));
        if(filterButtons[0]) filterButtons[0].classList.add('active');

        renderPlayers(searchedPlayers);
    })
}
/* Default ratings shared with the packaged boxing title. */
(function(){const keys=SGEEngine.ratingKeys;
function initialRating(id){let x=(id+17)*719;return Object.fromEntries(keys.map(k=>{x=(x*9301+49297)%233280;return[k,62+Math.floor(x/233280*28)]}))}
const profiles={
'Muhammad Ali':[87,79,92,88,94,95,97,91,97,'Boxer'],
'Mike Tyson':[91,96,81,84,77,85,94,80,83,'Slugger'],
'Joe Frazier':[94,91,76,91,91,85,83,89,86,'Swarmer'],
'George Foreman':[82,98,71,94,80,81,72,80,86,'Slugger'],
'Sugar Ray Leonard':[89,85,91,90,92,96,97,91,96,'Boxer-puncher'],
'Floyd Mayweather':[79,72,98,88,91,98,94,92,98,'Counterpuncher'],
'Manny Pacquiao':[96,87,82,85,93,89,97,90,92,'Swarmer'],
'Ray Robinson':[90,89,91,92,95,97,96,94,98,'Boxer-puncher'],
'Rocky Marciano':[89,94,73,97,95,83,74,96,85,'Swarmer'],
'Lennox Lewis':[81,94,87,86,86,91,82,84,94,'Boxer-puncher'],
'Gene Tunney':[86,76,91,92,94,92,88,94,95,'Boxer'],
'Joe Louis':[86,96,84,86,89,95,88,85,95,'Boxer-puncher'],
'Larry Holmes':[88,82,89,91,93,94,88,93,95,'Boxer'],
'Evander Holyfield':[92,85,85,94,96,92,87,94,93,'Boxer-puncher'],
'Roberto Duran':[94,90,86,94,92,95,90,93,96,'Swarmer'],
'Marvin Hagler':[91,89,87,96,96,94,86,95,95,'Boxer-puncher'],
'Thomas Hearns':[86,97,85,79,86,93,93,83,92,'Boxer-puncher'],
'Pernell Whitaker':[78,72,97,88,92,96,95,92,97,'Counterpuncher'],
'Willie Pep':[84,62,98,85,94,96,96,95,97,'Boxer'],
'Julio Cesar Chavez':[94,90,84,96,95,94,84,95,95,'Swarmer'],
'Jack Dempsey':[91,94,78,90,90,85,87,90,87,'Swarmer'],
'Jack Johnson':[77,84,93,92,90,94,86,92,96,'Counterpuncher'],
'Tyson Fury':[79,83,90,89,91,91,84,93,94,'Boxer'],
'Vitali Klitchko':[88,92,86,95,91,91,80,90,91,'Boxer-puncher'],
'Wladimir Klitchko':[79,94,88,79,86,92,82,85,91,'Boxer-puncher'],
'Sonny Liston':[81,97,82,90,83,88,78,84,87,'Slugger'],
'David Tua':[82,96,73,96,85,79,78,87,80,'Slugger'],
'Roy Jones Jr.':[85,91,93,81,87,95,98,87,94,'Counterpuncher'],
'Bernard Hopkins':[77,79,94,91,91,96,82,93,98,'Counterpuncher'],
'James Toney':[76,85,94,94,86,95,84,90,96,'Counterpuncher'],
'Gennady Golovkin':[91,93,84,96,91,92,82,93,93,'Boxer-puncher'],
'Alexis Arguello':[84,95,84,88,91,94,85,89,94,'Boxer-puncher'],
'Salvador Sánchez':[89,84,92,91,95,95,95,95,96,'Counterpuncher'],
'Marco Antonio Barrera':[88,86,87,89,91,93,86,91,93,'Boxer-puncher'],
'Erik Morales':[89,89,82,91,91,92,87,90,93,'Boxer-puncher'],
'Juan Manuel Marquez':[83,89,91,88,89,95,88,89,96,'Counterpuncher'],
'Oscar de la Hoya':[89,86,89,86,88,93,94,87,91,'Boxer-puncher'],
'Felix Trinidad':[88,94,80,82,90,89,87,88,88,'Slugger'],
'Henry Armstrong':[98,84,80,92,98,91,91,97,91,'Swarmer'],
'Carlos Monzon':[83,89,89,95,95,94,81,95,95,'Boxer-puncher'],
'Archie Moore':[82,95,91,89,89,95,80,91,97,'Counterpuncher'],
'Floyd Patterson':[88,89,85,77,87,90,95,86,88,'Boxer-puncher'],
'Ken Norton':[88,86,84,84,92,88,82,93,88,'Swarmer']
};
function defaults(id){const p=profiles[roster[id].name];return p?.length?Object.fromEntries(keys.map((k,i)=>[k,p[i]])):initialRating(id)}
function defaultStyle(id){return profiles[roster[id].name]?.[9]||Object.keys(SGEEngine.styles)[id%5]}

window.SGEBoxingRoster=roster.map(f=>({...f,ratings:defaults(f.id),style:defaultStyle(f.id),profile:profiles[f.name]?.length?'Curated game estimate':'Generated placeholder'}));})();
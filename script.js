const BASE_URL = "https://fwpznxhkrtlglmuqrgwa.supabase.co/functions/v1/app";
const SANDBOX_ID = "Konstantinos-Apostolidis is cooked with API";
let currentBoard = null;

async function fetchBoard() {
  console.log("fetchBoard() called");

  try {
    const response = await fetch(`${BASE_URL}/boards`, {
      method: "GET",
      headers: {
        "X-Sandbox-Id": SANDBOX_ID
      }
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    const boards = await response.json();
    console.log("Boards from API:", boards);

    const board = boards[0]; 
    console.log("Using board:", board);

    
    currentBoard = board;

    
    renderBoard(board);

  } catch (error) {
    console.error("Error fetching board:", error);
  }
}



function renderBoard(board) {
  
  const toDoColumn = document.querySelector(".ToDo .cards");
  const inProgressColumn = document.querySelector(".InProgress .cards");
  const doneColumn = document.querySelector(".Done .cards");

  
  toDoColumn.innerHTML = "";
  inProgressColumn.innerHTML = "";
  doneColumn.innerHTML = "";

  
  board.lists.forEach((list) => {
    let targetColumn = null;

    if (list.name === "To Do") {
      targetColumn = toDoColumn;
    } else if (list.name === "In Progress") {
      targetColumn = inProgressColumn;
    } else if (list.name === "Done") {
      targetColumn = doneColumn;
    }

    
    if (!targetColumn) return;

    
    list.tasks.forEach((task) => {
      const card = document.createElement("div");
      card.className = "card";

      card.textContent = task.title;

      targetColumn.appendChild(card);
    });
  });
}

function getListIdByName(name) {
  if (!currentBoard) return null;
  const list = currentBoard.lists.find((l) => l.name === name);
  return list ? list.id : null;
}

async function addTaskToApi(listName, title) {
  const listId = getListIdByName(listName);
  if (!listId) {
    console.error("Could not find list with name:", listName);
    return;
  }

  try {
    const response = await fetch(`${BASE_URL}/lists/${listId}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sandbox-Id": SANDBOX_ID
      },
      body: JSON.stringify({
        title: title,
        description: ""
      })
    });

    if (!response.ok) {
      throw new Error("Failed to create task");
    }

    const newTask = await response.json();
    console.log("Created task:", newTask);

   
    fetchBoard();

  } catch (error) {
    console.error("Error adding task:", error);
  }
}



document.addEventListener("DOMContentLoaded", () => {
  fetchBoard();
});


document.addEventListener("DOMContentLoaded", function () {
  console.log("DOMContentLoaded fired");

  
  fetchBoard();

  
  const inputAreas = document.querySelectorAll(".inputarea");

  inputAreas.forEach(function (area) {
    const input = area.querySelector(".task-input");
    const button = area.querySelector("button");
    const cardsContainer = area.parentElement.querySelector(".cards");

    
    let listName = null;
    if (area.closest(".ToDo")) {
      listName = "To Do";
    } else if (area.closest(".InProgress")) {
      listName = "In Progress";
    } else if (area.closest(".Done")) {
      listName = "Done";
    }

    button.addEventListener("click", function () {
      const text = input.value.trim();
      if (text === "") return;

    
      addTaskToApi(listName, text);

      input.value = "";
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        button.click();
      }
    });
  });
});


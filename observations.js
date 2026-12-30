globalThis.ticketObservations = [
  {
    "id": "c-once",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "once",
    "mode": "early",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "c-fixed",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "fixed",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "c-pair",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "pair",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          }
        ]
      },
      {
        "input": "touch",
        "intent": "stamp",
        "events": [
          {
            "type": "pointerdown",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "c-guard",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "guard",
    "mode": "wait",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "ignored",
            "on": "stamp",
            "via": "click"
          }
        ]
      },
      {
        "input": "touch",
        "intent": "stamp",
        "events": [
          {
            "type": "pointerdown",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "ignored",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "c-mouse",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "mouse",
    "mode": "early",
    "boundaries": "driver",
    "actions": [
      {
        "input": "mouse",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "click",
            "on": "gate",
            "via": "mouse"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "c-leave",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "leave",
    "mode": "early",
    "boundaries": "driver",
    "actions": [
      {
        "input": "mouse",
        "intent": "cancel",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "outside",
            "via": "mouse"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "c-cancel",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "cancel",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "mouse",
        "intent": "cancel",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "pointerup",
            "on": "outside",
            "via": "mouse"
          }
        ]
      }
    ],
    "final": "closed"
  },
  {
    "id": "c-enter",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "enter",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "Enter",
        "intent": "open",
        "events": [
          {
            "type": "keydown",
            "on": "preview",
            "via": "Enter"
          },
          {
            "type": "click",
            "on": "preview",
            "via": ""
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          },
          {
            "type": "keyup",
            "on": "stamp",
            "via": "Enter"
          }
        ]
      },
      {
        "input": "Enter",
        "intent": "stamp",
        "events": [
          {
            "type": "keydown",
            "on": "stamp",
            "via": "Enter"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": ""
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          },
          {
            "type": "keyup",
            "on": "stamp",
            "via": "Enter"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "c-space",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "space",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "Space",
        "intent": "open",
        "events": [
          {
            "type": "keydown",
            "on": "preview",
            "via": "Space"
          },
          {
            "type": "keyup",
            "on": "preview",
            "via": "Space"
          },
          {
            "type": "click",
            "on": "preview",
            "via": ""
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          }
        ]
      },
      {
        "input": "Space",
        "intent": "stamp",
        "events": [
          {
            "type": "keydown",
            "on": "stamp",
            "via": "Space"
          },
          {
            "type": "keyup",
            "on": "stamp",
            "via": "Space"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": ""
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "c-later",
    "engine": "chromium",
    "version": "151.0.7922.34",
    "test": "later",
    "mode": "wait",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "ignored",
            "on": "stamp",
            "via": "click"
          }
        ]
      },
      {
        "input": "touch",
        "intent": "stamp",
        "events": [
          {
            "type": "pointerdown",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "w-once",
    "engine": "webkit",
    "version": "26.5",
    "test": "once",
    "mode": "early",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "w-fixed",
    "engine": "webkit",
    "version": "26.5",
    "test": "fixed",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "w-pair",
    "engine": "webkit",
    "version": "26.5",
    "test": "pair",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          }
        ]
      },
      {
        "input": "touch",
        "intent": "stamp",
        "events": [
          {
            "type": "pointerdown",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "w-guard",
    "engine": "webkit",
    "version": "26.5",
    "test": "guard",
    "mode": "wait",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "ignored",
            "on": "stamp",
            "via": "click"
          }
        ]
      },
      {
        "input": "touch",
        "intent": "stamp",
        "events": [
          {
            "type": "pointerdown",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "ignored",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "w-mouse",
    "engine": "webkit",
    "version": "26.5",
    "test": "mouse",
    "mode": "early",
    "boundaries": "driver",
    "actions": [
      {
        "input": "mouse",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "click",
            "on": "gate",
            "via": "mouse"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "w-leave",
    "engine": "webkit",
    "version": "26.5",
    "test": "leave",
    "mode": "early",
    "boundaries": "driver",
    "actions": [
      {
        "input": "mouse",
        "intent": "cancel",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "outside",
            "via": "mouse"
          }
        ]
      }
    ],
    "final": "open"
  },
  {
    "id": "w-cancel",
    "engine": "webkit",
    "version": "26.5",
    "test": "cancel",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "mouse",
        "intent": "cancel",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "mouse"
          },
          {
            "type": "pointerup",
            "on": "outside",
            "via": "mouse"
          }
        ]
      }
    ],
    "final": "closed"
  },
  {
    "id": "w-enter",
    "engine": "webkit",
    "version": "26.5",
    "test": "enter",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "Enter",
        "intent": "open",
        "events": [
          {
            "type": "keydown",
            "on": "preview",
            "via": "Enter"
          },
          {
            "type": "click",
            "on": "preview",
            "via": ""
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          },
          {
            "type": "keyup",
            "on": "stamp",
            "via": "Enter"
          }
        ]
      },
      {
        "input": "Enter",
        "intent": "stamp",
        "events": [
          {
            "type": "keydown",
            "on": "stamp",
            "via": "Enter"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": ""
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          },
          {
            "type": "keyup",
            "on": "stamp",
            "via": "Enter"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "w-space",
    "engine": "webkit",
    "version": "26.5",
    "test": "space",
    "mode": "click",
    "boundaries": "driver",
    "actions": [
      {
        "input": "Space",
        "intent": "open",
        "events": [
          {
            "type": "keydown",
            "on": "preview",
            "via": "Space"
          },
          {
            "type": "keyup",
            "on": "preview",
            "via": "Space"
          },
          {
            "type": "click",
            "on": "preview",
            "via": ""
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "click"
          }
        ]
      },
      {
        "input": "Space",
        "intent": "stamp",
        "events": [
          {
            "type": "keydown",
            "on": "stamp",
            "via": "Space"
          },
          {
            "type": "keyup",
            "on": "stamp",
            "via": "Space"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": ""
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  },
  {
    "id": "w-later",
    "engine": "webkit",
    "version": "26.5",
    "test": "later",
    "mode": "wait",
    "boundaries": "driver",
    "actions": [
      {
        "input": "touch",
        "intent": "open",
        "events": [
          {
            "type": "pointerdown",
            "on": "preview",
            "via": "touch"
          },
          {
            "type": "opened",
            "on": "preview",
            "via": "pointerdown"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "ignored",
            "on": "stamp",
            "via": "click"
          }
        ]
      },
      {
        "input": "touch",
        "intent": "stamp",
        "events": [
          {
            "type": "pointerdown",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "pointerup",
            "on": "stamp",
            "via": "touch"
          },
          {
            "type": "click",
            "on": "stamp",
            "via": "mouse"
          },
          {
            "type": "stamped",
            "on": "stamp",
            "via": "click"
          }
        ]
      }
    ],
    "final": "stamped"
  }
];

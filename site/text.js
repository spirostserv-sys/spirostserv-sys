// Everything the page says while it runs. The fixed text is in index.html, in both languages.
export const text = {
  el: {
    title: 'Κάποιος προσπαθεί να μπει · Spiros',
    subject: {
      '127.0.0.10': 'Η Άννα',
      '127.0.0.11': 'Ο Νίκος',
      '127.0.0.66': 'Ο Άγνωστος 1',
      '127.0.0.77': 'Ο Άγνωστος 2',
      '127.0.0.88': 'Ο Άγνωστος 3',
    },
    start: 'Ξεκίνα',
    resume: 'Συνέχισε',
    pause: 'Παύση',
    again: 'Ξανά από την αρχή',
    step: (n, total) => `Προσπάθεια ${n} από ${total}`,
    count: (wrong, right) =>
      `${wrong} ${wrong === 1 ? 'λάθος' : 'λάθη'}, ${right} ${right === 1 ? 'σωστός' : 'σωστοί'}`,
    waiting: 'Πάτα «Ξεκίνα» για να δεις την επίθεση.',
    ownSuccess: (who) => `${who} έβαλε τον σωστό κωδικό και μπήκε.`,
    ownMistake: (who) => `${who} έγραψε λάθος κωδικό. Συμβαίνει σε όλους.`,
    success: (who, user) => `${who} βρήκε τον κωδικό του λογαριασμού «${user}» και μπήκε.`,
    failure: (who, user) => `${who} δοκίμασε έναν κωδικό για τον λογαριασμό «${user}». Λάθος.`,
    strange: (who) => `${who} έδωσε ένα πολύ παράξενο όνομα χρήστη. Ο κωδικός ήταν λάθος.`,
    quiet: 'Κανένας συναγερμός.',
    badge: {
      guessing: 'Μαντεύει κωδικούς',
      spraying: 'Πολλοί λογαριασμοί',
      'break-in': 'Μπήκε μέσα',
    },
    alarm: {
      '127.0.0.66 guessing':
        'Συναγερμός για τον Άγνωστο 1. Πέντε λάθη στον ίδιο λογαριασμό: μάλλον μαντεύει κωδικούς.',
      '127.0.0.66 break-in':
        'Σοβαρός συναγερμός. Ο Άγνωστος 1 μάντευε κωδικούς και τώρα μπήκε.',
      '127.0.0.77 spraying':
        'Συναγερμός για τον Άγνωστο 2. Δοκιμάζει από έναν κωδικό σε κάθε λογαριασμό, για να μη φανεί.',
      '127.0.0.88 guessing':
        'Συναγερμός για τον Άγνωστο 3. Πέντε λάθη με το ίδιο παράξενο όνομα. Τι κρύβει; Δες πιο κάτω.',
    },
    end: 'Τέλος. Το πρόγραμμα βρήκε και τους τρεις αγνώστους και δεν κατηγόρησε κανέναν υπάλληλο.',
    right: 'Σωστά, ήταν ο άγνωστος.',
    wrong: 'Αυτό ήθελε να πιστέψεις ο εισβολέας.',
  },
  en: {
    title: 'Someone is trying to get in · Spiros',
    subject: {
      '127.0.0.10': 'Anna',
      '127.0.0.11': 'Nikos',
      '127.0.0.66': 'Unknown 1',
      '127.0.0.77': 'Unknown 2',
      '127.0.0.88': 'Unknown 3',
    },
    start: 'Start',
    resume: 'Continue',
    pause: 'Pause',
    again: 'Start again',
    step: (n, total) => `Attempt ${n} of ${total}`,
    count: (wrong, right) => `${wrong} wrong, ${right} right`,
    waiting: 'Press Start to watch the attack.',
    ownSuccess: (who) => `${who} typed the right password and got in.`,
    ownMistake: (who) => `${who} typed a wrong password. It happens to everyone.`,
    success: (who, user) => `${who} found the password of the account “${user}” and got in.`,
    failure: (who, user) => `${who} tried a password for the account “${user}”. Wrong.`,
    strange: (who) => `${who} gave a very strange user name. The password was wrong.`,
    quiet: 'No alarm.',
    badge: {
      guessing: 'Guessing passwords',
      spraying: 'Many accounts',
      'break-in': 'Got in',
    },
    alarm: {
      '127.0.0.66 guessing':
        'Alarm for Unknown 1. Five mistakes on the same account: probably someone who guesses passwords.',
      '127.0.0.66 break-in':
        'Serious alarm. Unknown 1 was guessing passwords and has now got in.',
      '127.0.0.77 spraying':
        'Alarm for Unknown 2. It tries one password on each account, so that nobody notices.',
      '127.0.0.88 guessing':
        'Alarm for Unknown 3. Five mistakes with the same strange name. What does it hide? See below.',
    },
    end: 'The end. The program found all three unknown computers and did not blame any employee.',
    right: 'Correct, it was the unknown computer.',
    wrong: 'That is what the attacker wanted you to believe.',
  },
}

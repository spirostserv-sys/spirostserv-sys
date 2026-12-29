// The same rule as LOGIN in labs/01-ssh-login-attacks/detect.py. The visitor chooses the user name,
// so the pattern reads to the end of the line, where the server itself writes the address.
const LOGIN =
  /^(Failed|Accepted) \S+ for (?:invalid user )?(.*) from (\S+) port \d+(?: ssh2)?(?:: .*)?$/

export const attacker = '127.0.0.88'

/** What an SSH server writes when someone fails to log in with this user name. */
export const failedLogin = (user) =>
  `Failed password for invalid user ${user} from ${attacker} port 57855 ssh2`

/** Splits a message into the name that the visitor chose and the address that the server added. */
export function read(message) {
  const [, , user, address] = LOGIN.exec(message)
  const end = message.lastIndexOf(address)
  const start = message.lastIndexOf(` from ${address} port `) - user.length
  return {
    user,
    address,
    parts: [
      message.slice(0, start),
      message.slice(start, start + user.length),
      message.slice(start + user.length, end),
      message.slice(end, end + address.length),
      message.slice(end + address.length),
    ],
  }
}

/** The mistake: believe the first address in the line. */
export const naiveAddress = (message) => / from (\d+\.\d+\.\d+\.\d+)/.exec(message)[1]

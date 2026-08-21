export default function Stamp({ occupied }) {
  return (
    <span className={`stamp ${occupied ? 'stamp--occupied' : 'stamp--vacant'}`}>
      {occupied ? 'Occupied' : 'Vacant'}
    </span>
  )
}

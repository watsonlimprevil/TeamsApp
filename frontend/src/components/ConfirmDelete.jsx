export default function ConfirmDelete({ confirm, cancel, deleting }) {
  if (!deleting) {
    return null;
  }
  return (
    <div>
      <p>
        please be aware that deleting the team will also be deleting all the
        projects and tasks associated with that team
      </p>
      <button onClick={confirm}>Confirm</button>
      <button onClick={cancel}>Cancel</button>
    </div>
  );
}

export function RecordAttachmentLinks({files}: {files:{id:string;filename:string}[]}) {
  if (!files.length) return null;
  return <section className="mt-8">
    <h2 className="font-semibold">Attachments</h2>
    <ul>{files.map(file => <li key={file.id}>
      <a href={`/api/media/${file.id}?download=1`} download={file.filename}>{file.filename}</a>
    </li>)}</ul>
  </section>;
}

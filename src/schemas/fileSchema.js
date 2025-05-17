

export default function fileSchema(file, size, type){
    if(file.size){
        if(file.size > size * 1024 * 1024){
            return `${type} size must be less than ${size}MB`;
        }
        if(!file.type.startsWith(`${type.toLowerCase()}/`)){
            return `Only ${type.toLowerCase()} files are allowed`;
        }
    }
    return "";
}